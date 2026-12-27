-- Real client reviews replace the sample ones (Dec 2026, requested by the owner).
--  * Removes only the three sample rows the setup script added (name 'Sample review', sort 900-999).
--  * Adds the clients' own words from the owner's WhatsApp chats, exactly as they wrote them.
--    Names are the first names or nicknames shown in those chats; no phone numbers.
--  * Rating 0 means "no star rating given": the site then shows no stars rather than invented ones.

alter table public.reviews drop constraint if exists reviews_rating_check;
alter table public.reviews add constraint reviews_rating_check check (rating between 0 and 5);

delete from public.reviews where name = 'Sample review' and sort between 900 and 999;

insert into public.reviews (name, area, rating, text, images, featured, visible, sort)
select * from (values
  ('Client, via WhatsApp', '', 0,
   'Nail art romba beautiful-ah irundhuchu! En girlfriend-ku romba romba pidichirundhuchu, especially ava graduation-ku perfect-ah irundhuchu. Design romba neat-ah, elegant-ah irundhuchu. Ava romba happy! Thank you so much for the amazing work. Definitely recommend pannuren! ❤️ Thank you so much Akshaya....',
   array[]::text[], true, true, 10),
  ('Charu', '', 0,
   'Mehendi stain kuda nails super ah iruku da. Yeahh thought the same! Super ah Iruku. Romba pidichirku. Thank you so much ✨',
   array[]::text[], true, true, 20),
  ('Shabeera', '', 0,
   'Semmaya iruku broo. Mass ah panni kuduthurkeenga. Nails vecha odane kaiye alagaaiduchu😂❤️👌',
   array[]::text[], true, true, 30),
  ('Sai', '', 0,
   'Nala eruku nga 😭❤️ Nala eruku nala eruku ❤️',
   array[]::text[], false, true, 40),
  ('Press-on client, via WhatsApp', '', 0,
   'Receive aayiduchu ka... Azhaga iruku✨💚',
   array[]::text[], false, true, 50)
) as v(name, area, rating, text, images, featured, visible, sort)
where not exists (select 1 from public.reviews x where x.text = v.text);
