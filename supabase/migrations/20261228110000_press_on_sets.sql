-- Press-on sets from rojus (28 Dec 2026). No prices given, so price 0:
-- the site shows "Our artist will tell you the price directly" and a WhatsApp button.
-- Photos are served by the website itself from /press-ons/. The owner can edit everything in the app.
insert into public.products (slug, name, description, price, made_to_order, shape, length, tags, sizes, images, featured, visible, sort)
values (
  'magenta-butterfly-moon',
  'Magenta Butterfly Moon',
  E'Glossy magenta shimmer with hand-sculpted gold. A gold star, a crescent moon and soft-pink butterfly nails with glittering wings, finished with flowing gold swirls on the rest.\n\nLong almond shape. Handmade to your size, so every nail fits.\n\n- 10 nails, made to fit you\n- Hand-painted gold 3D detail\n- Free kit: glue tabs, liquid glue, cuticle pusher, buffer and alcohol wipes',
  0, true, 'Almond', 'Long',
  array['Glitter', 'Gold', 'Nail art', 'New Year'],
  array['S', 'M', 'L'],
  array['/press-ons/magenta-butterfly-moon-1.webp', '/press-ons/magenta-butterfly-moon-2.webp'],
  true, true, 1
)
on conflict (slug) do nothing;

insert into public.products (slug, name, description, price, made_to_order, shape, length, tags, sizes, images, featured, visible, sort)
values (
  'mint-gold-glow',
  'Mint Gold Glow',
  E'Soft mint shimmer with a sweep of chunky gold glitter along each edge. Fresh, light and easy to wear every day, with just enough sparkle.\n\nShort oval shape. Handmade to your size, so every nail fits.\n\n- 10 nails, made to fit you\n- Gold glitter edges on every nail\n- Free kit: glue tabs, liquid glue, cuticle pusher, buffer and alcohol wipes',
  0, true, 'Oval', 'Short',
  array['Pastel', 'Glitter', 'Gold'],
  array['S', 'M', 'L'],
  array['/press-ons/mint-gold-glow-1.webp', '/press-ons/mint-gold-glow-2.webp'],
  true, true, 2
)
on conflict (slug) do nothing;

insert into public.products (slug, name, description, price, made_to_order, shape, length, tags, sizes, images, featured, visible, sort)
values (
  'pearl-blossom-bridal',
  'Pearl Blossom Bridal',
  E'Rosy pink shimmer with hand-sculpted gold vines and swirls, little pearls with gold beads, and a white flower on each ring finger. Made for brides, engagements and every big day.\n\nLong almond shape. Handmade to your size, so every nail fits.\n\n- 10 nails, made to fit you\n- 3D gold detail, pearls and flowers\n- Free kit: glue tabs, liquid glue, cuticle pusher, buffer and alcohol wipes',
  0, true, 'Almond', 'Long',
  array['Bridal', 'Pearls', 'Gold', 'Nail art'],
  array['S', 'M', 'L'],
  array['/press-ons/pearl-blossom-bridal-1.webp', '/press-ons/pearl-blossom-bridal-2.webp'],
  true, true, 3
)
on conflict (slug) do nothing;

insert into public.products (slug, name, description, price, made_to_order, shape, length, tags, sizes, images, featured, visible, sort)
values (
  'terracotta-gold-waves',
  'Terracotta Gold Waves',
  E'Glossy terracotta nude with layered gold waves sculpted along every tip. A modern French that goes with everything, from office days to festive nights.\n\nMedium almond shape. Handmade to your size, so every nail fits.\n\n- 10 nails, made to fit you\n- 3D gold wave tips\n- Free kit: glue tabs, liquid glue, cuticle pusher, buffer and alcohol wipes',
  0, true, 'Almond', 'Medium',
  array['Nude', 'French', 'Gold'],
  array['S', 'M', 'L'],
  array['/press-ons/terracotta-gold-waves-1.webp', '/press-ons/terracotta-gold-waves-2.webp'],
  true, true, 4
)
on conflict (slug) do nothing;
