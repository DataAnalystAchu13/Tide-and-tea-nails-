-- Owner asked for short English reviews with made-up names (28 Dec 2026).
-- Each row stays a real client's WhatsApp review: a short, faithful English translation of what they wrote,
-- with a changed first name. The site shows "Real WhatsApp reviews, translated to English. Names changed for privacy."
-- Rows are matched by their original name OR their original/shortened text, so this works whichever state the row is in.
update public.reviews set name = 'Arjun',
  text = 'The nail art was beautiful! My girlfriend loved it, perfect for her graduation. ❤️'
  where name = 'Client, via WhatsApp' or text like 'Nail art romba beautiful-ah irundhuchu!%';
update public.reviews set name = 'Nivetha',
  text = 'The nails look great even with my mehendi stain. Loved it, thank you so much ✨'
  where name in ('Charu', 'C.') or text like 'Mehendi stain kuda nails super ah iruku da%';
update public.reviews set name = 'Meera',
  text = 'Looks amazing! My hands looked beautiful the moment the nails went on 😂❤️👌'
  where name = 'Shabeera' or text like 'Semmaya iruku broo.%' or text like 'Nails vecha odane kaiye alagaaiduchu%';
update public.reviews set name = 'Divya',
  text = 'They look good, really good ❤️'
  where name = 'Sai' or text like 'Nala eruku%';
update public.reviews set name = 'Kavya',
  text = 'Received them! They are so pretty ✨💚'
  where name in ('Press-on client, via WhatsApp', 'Press-on client') or text like 'Receive aayiduchu ka...%';
