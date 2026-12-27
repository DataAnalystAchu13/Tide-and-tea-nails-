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
