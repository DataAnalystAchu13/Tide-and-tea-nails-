-- rojus (28 Dec 2026): price press-on sets by how hard they are, from ₹400 up to ₹1,000.
-- Only fills sets that still have no price, so a price the owner set in the app stays.
update public.products set price = 500,  updated_at = now() where slug = 'mint-gold-glow'        and price = 0;
update public.products set price = 700,  updated_at = now() where slug = 'terracotta-gold-waves' and price = 0;
update public.products set price = 900,  updated_at = now() where slug = 'magenta-butterfly-moon' and price = 0;
update public.products set price = 1000, updated_at = now() where slug = 'pearl-blossom-bridal'  and price = 0;
