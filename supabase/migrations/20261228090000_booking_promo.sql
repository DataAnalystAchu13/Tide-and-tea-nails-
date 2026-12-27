-- New Year offer and promo codes on bookings (Dec 2026, requested by the owner).
--  * Coupons (the same table the press-on shop uses) now work on booking requests too.
--  * booking_coupon(code) lets the booking page check a code without exposing the coupons table.
--  * A trigger re-checks the code when a booking is inserted and recomputes the discount,
--    the total and the advance, so a tampered page can't give itself a bigger discount.
--  * "Quote only" bookings (prices hidden, or a set with no fixed price) keep total 0:
--    the owner sets the price when she approves, and the code stays on the booking for her to apply.
--  * A code counts as used when the booking is confirmed.
--  * Seeds NEWYEAR20: 20% off bookings of ₹2,000 or more, valid till 18 January 2027.

create or replace function private.usable_coupon(p_code text)
returns public.coupons
language sql
stable
security definer
set search_path = ''
as $$
  select c.* from public.coupons c
   where c.code = upper(btrim(coalesce(p_code, '')))
     and c.active
     and (c.expires_at is null or c.expires_at >= (now() at time zone 'Asia/Kolkata')::date)
     and (c.max_uses = 0 or c.uses < c.max_uses)
$$;

-- Public: what the booking page needs to show the discount. Null when the code can't be used.
create or replace function public.booking_coupon(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c public.coupons;
begin
  c := private.usable_coupon(p_code);
  if c.code is null then return null; end if;
  return jsonb_build_object('code', c.code, 'type', c.type, 'value', c.value, 'minOrder', c.min_order,
                            'maxDiscount', c.max_discount, 'expiresAt', c.expires_at, 'note', c.note);
end;
$$;
revoke all on function public.booking_coupon(text) from public;
grant execute on function public.booking_coupon(text) to anon, authenticated;

create or replace function public.bookings_apply_coupon()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  code text := upper(btrim(coalesce(new.price ->> 'coupon', '')));
  quote_only boolean := coalesce((new.price ->> 'quoteOnly')::boolean, false);
  sub integer := coalesce((new.price ->> 'subtotal')::numeric, (new.price ->> 'total')::numeric, 0)::integer;
  pct numeric;
  c public.coupons;
  disc integer := 0;
  total integer;
begin
  if code = '' and not (new.price ? 'discount') then return new; end if;
  if code <> '' then
    c := private.usable_coupon(code);
    if c.code is null then code := ''; end if;
  end if;
  if quote_only then
    new.price := new.price || jsonb_build_object('coupon', code, 'discount', 0);
    return new;
  end if;
  if code <> '' and sub >= c.min_order then
    disc := case when c.type = 'percent' then floor(sub * least(100, c.value) / 100.0)::integer else c.value end;
    if c.max_discount > 0 then disc := least(disc, c.max_discount); end if;
    disc := least(disc, sub);
  end if;
  select coalesce((data ->> 'advancePercent')::numeric, 30) into pct from public.config where id = 'main';
  pct := coalesce(pct, 30);
  total := sub - disc;
  new.price := new.price || jsonb_build_object(
    'coupon', case when disc > 0 then code else '' end,
    'discount', disc, 'subtotal', sub, 'total', total,
    'advance', (ceil(total * pct / 100.0 / 10.0) * 10)::integer);
  return new;
end;
$$;

drop trigger if exists bookings_apply_coupon on public.bookings;
create trigger bookings_apply_coupon before insert on public.bookings
  for each row execute function public.bookings_apply_coupon();

create or replace function public.bookings_count_coupon()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'confirmed' and old.status is distinct from 'confirmed' and coalesce(new.price ->> 'coupon', '') <> '' then
    update public.coupons set uses = uses + 1 where code = new.price ->> 'coupon';
  end if;
  return null;
end;
$$;

drop trigger if exists bookings_count_coupon on public.bookings;
create trigger bookings_count_coupon after update of status on public.bookings
  for each row execute function public.bookings_count_coupon();

-- The owner's "new request" alert says when the artist still has to set the price, and names the code.
create or replace function public.bookings_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  clash boolean;
  quote_only boolean := coalesce((new.price ->> 'quoteOnly')::boolean, false);
  code text := coalesce(new.price ->> 'coupon', '');
begin
  if tg_op = 'INSERT' then
    perform public.notify_owners(
      'New request from ' || coalesce(nullif(new.name, ''), 'a client'),
      coalesce(new.extension ->> 'name', 'Nail set') || ' · ' || to_char(new.date, 'Dy DD Mon') || ' at ' || new.slot
        || ' · ' || case when quote_only then 'you set the price' else private.money((new.price ->> 'total')::numeric) end
        || case when code <> '' then ' · code ' || code else '' end
        || case when quote_only then ' · tap to approve' else ' · waiting for advance' end,
      jsonb_build_object('type', 'booking', 'bookingId', new.id::text));
  elsif new.status = 'payment_submitted' and old.status is distinct from new.status then
    select exists (
      select 1 from public.slots_taken t
       where t.date = new.date and t.slot = new.slot and t.booking_id <> new.id
    ) into clash;
    perform public.notify_owners(
      new.name || ' paid the advance',
      private.money((new.price ->> 'advance')::numeric) || ' · UPI ref ' || new.payment_ref
        || case when clash then ' · SLOT CLASH: someone else holds ' || to_char(new.date, 'DD Mon') || ' ' || new.slot
                else '. Slot held. Tap to confirm.' end,
      jsonb_build_object('type', 'booking', 'bookingId', new.id::text));
  end if;
  return null;
end;
$$;

insert into public.coupons (code, type, value, min_order, max_discount, max_uses, expires_at, active, note)
values ('NEWYEAR20', 'percent', 20, 2000, 0, 0, date '2027-01-18', true, 'New Year offer: 20% off bookings of ₹2,000 or more')
on conflict (code) do update
  set type = excluded.type, value = excluded.value, min_order = excluded.min_order,
      expires_at = excluded.expires_at, active = true, note = excluded.note;
