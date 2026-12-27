-- Owner asked for shorter reviews without full names (Dec 2026).
-- Each real WhatsApp review becomes one short line in the client's exact words, signed with an initial.
update public.reviews set name = 'Client', text = 'Nail art romba beautiful-ah irundhuchu!'
 where text like 'Nail art romba beautiful-ah irundhuchu!%' and sort = 10;
update public.reviews set name = 'C.', text = 'Mehendi stain kuda nails super ah iruku da'
 where text like 'Mehendi stain kuda nails super ah iruku da.%' and sort = 20;
update public.reviews set name = 'S.', text = 'Nails vecha odane kaiye alagaaiduchu😂❤️👌'
 where text like 'Semmaya iruku broo.%' and sort = 30;
update public.reviews set name = 'S.', text = 'Nala eruku nala eruku ❤️'
 where text like 'Nala eruku nga%' and sort = 40;
update public.reviews set name = 'Press-on client', text = 'Receive aayiduchu ka... Azhaga iruku✨💚'
 where text like 'Receive aayiduchu ka...%' and sort = 50;

-- Blog: the two starter posts get the owner's cover photos and lose their "sample" wording.
update public.posts set
  cover = '/img/blog-gold-chrome-french.webp',
  excerpt = 'Reusable press-ons or salon extensions? How they compare on wear time, care and occasions.',
  body = '## Press-ons

Reusable, quick to apply at home, and great for a weekend, a wedding or an event. Pop them off, store them in their box and wear them again.

## Extensions

Gel-X, acrylic and PolyGel last 3 to 4 weeks and are done by us at your home. Pick these when you want a set that stays on through work, travel and everything in between.

## Which one is for you?

Want to switch looks often or wear nails only for occasions? Go press-on. Want low-effort nails every day for a month? Go extensions. Glazed chrome with gold-edged French tips, like the set in the photo, works beautifully either way.'
where slug = 'demo-press-on-nails-vs-extensions-which-should-you-pick';

update public.posts set
  cover = '/img/blog-cherry-cat-eye.webp',
  excerpt = 'Five habits that keep your gel extensions looking fresh for weeks.',
  body = 'A glossy set like this cherry cat-eye with little bows only stays this shiny with a bit of care.

1. Wear gloves for dishes and cleaning
2. Use cuticle oil every night
3. Don''t use your nails as tools
4. Book your refill on time
5. Never peel off a lifting nail; message us instead'
where slug = 'demo-how-to-make-your-gel-extensions-last-longer';
