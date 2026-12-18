-- Retreats page: today's website content, copied from data/retreats.ts, data/retreat.ts, data/faq.ts
-- and components/retreats/Sections.tsx. Run with `yarn db:seed` after `yarn db:migrate`.
-- Safe to re-run: it clears the Retreats rows first. Photos point at images already in /public.

begin;

delete from public.page_sections where page = 'retreats';
delete from public.list_items where page = 'retreats';
delete from public.faqs where page = 'retreats';
delete from public.page_photos where page = 'retreats';
delete from public.retreat_programs;          -- also removes dates and itinerary
delete from public.retreat_settings;

insert into public.retreat_settings (id, included, not_included, room_facts, what_to_bring, dietary_note, meeting_point,
  directions_url, map_query, deposit, payment, cancellation, seo_title, seo_description)
values (1,
  array['Extended daily yoga practice', 'Pranayama and meditation', 'Yoga philosophy and how to live it day to day',
        'Vegetarian meals, herbal food and drinks', 'Accommodation in our off-grid sanctuary', 'Refreshing time at the river',
        'Guided barefoot jungle walks', 'Sri Lanka''s medicinal plants in our Ayurvedic gardens', 'Tree planting and karma yoga',
        'Transport from Maligawila temple'],
  array['Travel to Maligawila temple (we collect you there)'],
  array[]::text[],
  array['Light, comfortable clothes for yoga', 'Swimwear for the river', 'Sandals and shoes for walking', 'A refillable water bottle',
        'Insect repellent and sun protection', 'A torch for evening walks',
        'A power bank for your phone, if you have one'],
  '', 'Maligawila temple',
  'https://www.google.com/maps/search/?api=1&query=Maligawila%20Buddha%20Statue%2C%20Sri%20Lanka',
  'Maligawila Buddha Statue, Sri Lanka', '', '', '',
  'Off-Grid Yoga Retreats in Sri Lanka | Avadiya, Maligawila',
  'Unplugged jungle retreats: daily yoga, pranayama, meditation, river time, jungle walks and Ayurvedic gardens. USD 250 all inclusive. Small groups.');

with p as (
  insert into public.retreat_programs (slug, name, summary, days, price_usd, price_note, location, guide, offer, max_guests, sort)
  values ('awakening', 'Awakening Retreat',
    'Four days of digital fasting: extended daily yoga, pranayama and meditation, the river, barefoot jungle walks and our Ayurvedic gardens.',
    4, 250, 'all inclusive', 'Avadiya, Maligawila', 'Christina and the Avadiya team', 'Bring a friend: 20% off', 8, 1)
  returning id
)
insert into public.retreat_dates (program_id, start_date, end_date, status)
select id, '2026-12-17', '2026-12-20', 'open' from p;

insert into public.page_sections (page, key, eyebrow, title, intro, image_url, image_alt, image_position, message, visible) values
('retreats', 'hero', 'Avadiya Spiritual Retreat · Maligawila', 'Step off the grid',
  'Gift yourself the gift of presence. Yoga, meditation, river and jungle in an off-grid sanctuary in Maligawila, Sri Lanka.',
  '/images/retreats/hero.jpg', 'Two guests resting among the roots of a giant tree at the Avadiya retreat', '50% 55%',
  'Hi, I have a question about the Avadiya retreat: ', true),
('retreats', 'reviews', '', 'What our guests say', '', '', '', '', '', true),
('retreats', 'who', 'Is this for you?', 'Return to your quiet centre', '',
  '/images/retreats/who-tree.jpg', 'A guest bowing at the foot of a giant tree in the retreat grounds', '',
  'Small groups, all inclusive, guided by Christina and the Avadiya team.', true),
('retreats', 'dates', 'Dates & prices', 'Choose your dates',
  'All inclusive, small groups. Pick your dates and how many of you are coming. Nothing is paid until we confirm your place.', '', '', '', '', true),
('retreats', 'terms', '', 'Booking terms', '', '', '', '', '', true),
('retreats', 'included', 'What’s included', 'Everything, from the first breath to the last meal', 'From {price}, all inclusive, for your whole stay.', '', '', '', '', true),
('retreats', 'day', 'A day at the retreat', 'Follow the light, not the clock', 'Every day has its own rhythm. Exact timings are shared with you when you book.', '', '', '', '', true),
('retreats', 'itinerary', 'Itinerary', 'Your retreat, day by day', '', '', '', '', '', true),
('retreats', 'stay', 'Where you stay', 'Clay, wood and thatch, among old trees',
  'Simple, natural shelters built by hand in an off-grid sanctuary. No Wi-Fi, by design. Tap a photo to look around.', '', '', '', '', true),
('retreats', 'food', 'Food', 'Our food doesn’t come from a supermarket',
  E'Vegetarian meals, herbal food and drinks, with herbs and plants from our organic and Ayurvedic gardens.\n\nAmma prepares everything in the authentic, traditional Sri Lankan way, using ancient tools that have fed Sri Lankans for centuries. Come and taste it for yourself.',
  '', '', '', '', true),
('retreats', 'rituals', 'Rituals & community', 'More than a retreat',
  'Avadiya, meaning “awakening”, is a nature-based wellbeing initiative in the historic Maligawila region, with karma yoga projects that give back.', '', '', '', '', true),
('retreats', 'getting', 'Getting there', 'We’ll meet you at Maligawila temple',
  'Transport from Maligawila temple to the retreat is included. Tell us where you’re travelling from (Ella, Colombo or the airport) and we’ll help you plan the journey.',
  '/images/retreats/stay-fields.jpg', 'Open fields around the Avadiya retreat', '', 'Hi, I''m planning to join the Avadiya retreat and travelling from ', true),
('retreats', 'booking', 'How to book', 'Booking is a conversation', 'No accounts, no checkout. Just a message to a real person.', '', '', '', 'Hi, I''d like to reserve the Avadiya retreat on ', false),
('retreats', 'ravana', 'Coming January 2027', 'Avadiya Ravana Falls', 'The next Avadiya space, opening near Ravana Falls.', '', '', '', 'Hi, please let me know when Avadiya Ravana Falls opens.', false),
('retreats', 'faq', 'Before you book', 'Retreat questions', 'Something else on your mind? Send us a message, we''re happy to help.', '', '', '', '', true),
('retreats', 'band', '', 'Ready to unplug?', '', '', '', '', 'Hi, I''m interested in the Avadiya retreat on ', true);

insert into public.list_items (page, list_key, label, title, text, image_url, image_alt, sort) values
('retreats', 'who_points', '', 'You need a real break from screens', 'Off the grid and unplugged: days of digital fasting and mindfulness.', '', '', 1),
('retreats', 'who_points', '', 'You want to go deeper', 'Extended daily yoga, pranayama and meditation, and the philosophy behind them.', '', '', 2),
('retreats', 'who_points', '', 'You want to be held by nature', 'River, jungle and garden, in a sanctuary where only nature sets the pace.', '', '', 3),
('retreats', 'day_rhythm', 'First light', 'Breath and stillness', 'Pranayama and meditation as the jungle wakes around you.', '/images/home/day-first-light.jpg', 'Meditating on the rocks beside a jungle waterfall', 1),
('retreats', 'day_rhythm', 'Morning', 'Extended practice', 'A long, unhurried yoga practice in the open-air shala.', '/images/retreats/day-morning.jpg', 'A guest practising a handstand in the Avadiya shala, fields beyond', 2),
('retreats', 'day_rhythm', 'Midday', 'Nourish', 'Vegetarian food and herbal drinks, shared together in the garden.', '/images/retreats/day-midday.jpg', 'Guests and the Avadiya team holding plates of food in the garden', 3),
('retreats', 'day_rhythm', 'Afternoon', 'River and jungle', 'Cool off at the river, walk barefoot through the jungle, meet the medicinal plants of the Ayurvedic garden. Or simply relax and just be.', '/images/home/day-afternoon.jpg', 'A guest at the river beside the retreat', 4),
('retreats', 'day_rhythm', 'Dusk', 'Ritual and reflection', 'Yoga philosophy, ritual and firelight as the day fades.', '/images/retreats/day-dusk.jpg', 'A fire ritual at the retreat after dark', 5),
('retreats', 'day_rhythm', 'Night', 'Unplugged', 'No Wi-Fi, no screens. Just the stars and the sounds of the jungle.', '/images/retreats/day-night.jpg', 'Stars over the treetops at night', 6),
('retreats', 'rituals', '', 'Puja ceremonies', 'Take part in traditional ceremonies of flowers, fire and offering.', '/images/retreats/ritual-puja.jpg', 'A puja altar with flowers, fruit and offerings', 1),
('retreats', 'rituals', '', 'Karma yoga', 'Give back by planting trees and supporting local causes.', '/images/retreats/ritual-tree.jpg', 'Two guests planting a young tree together', 2),
('retreats', 'rituals', '', 'Local traditions', 'Share in Sri Lankan blessings and the warmth of the people who look after Avadiya.', '/images/retreats/ritual-blessing.jpg', 'An elder tying a blessing thread on a guest''s wrist', 3),
('retreats', 'booking_steps', '', 'Message us', 'Send a WhatsApp with the retreat dates and how many of you are coming.', '', '', 1),
('retreats', 'booking_steps', '', 'We confirm', 'We check your place, answer your questions and explain how to pay.', '', '', 2),
('retreats', 'booking_steps', '', 'Meet at the temple', 'We collect you from Maligawila temple and the retreat begins.', '', '', 3);

insert into public.page_photos (page, section, image_url, image_alt, size, sort) values
('retreats', 'stay', '/images/home/avadiya-retreat.jpg', 'The clay-and-tile retreat house among old trees and open fields', 'large', 1),
('retreats', 'stay', '/images/retreats/stay-hut.jpg', 'A thatched hut raised on wooden posts in the garden', 'tall', 2),
('retreats', 'stay', '/images/retreats/stay-bed.jpg', 'A simple bed with a mosquito net inside a wooden hut', 'tall', 3),
('retreats', 'stay', '/images/retreats/stay-lounge.jpg', 'A clay lounge with cushions, open to the garden', 'wide', 4),
('retreats', 'stay', '/images/retreats/stay-clay.jpg', 'Handmade clay walls with round windows and woven baskets', 'wide', 5),
('retreats', 'stay', '/images/retreats/stay-path.jpg', 'A stone path leading to the open-sided shala', 'tall', 6),
('retreats', 'stay', '/images/retreats/stay-nook.jpg', 'A quiet clay seating nook looking out to the trees', 'tall', 7),
('retreats', 'stay', '/images/retreats/stay-fields.jpg', 'Open green fields and trees around the retreat', 'large', 8),
('retreats', 'food', '/images/home/life-kitchen.jpg', 'Amma preparing coconut the traditional Sri Lankan way', '', 1),
('retreats', 'food', '/images/retreats/food-coconut.jpg', 'Freshly grated coconut in a clay bowl', '', 2),
('retreats', 'food', '/images/retreats/food-garden.jpg', 'Coconut palms and fruit trees in the retreat garden', '', 3),
('retreats', 'card', '/images/retreats/hero.jpg', 'Guests resting among the roots of a giant tree at Avadiya', '', 1),
('retreats', 'card', '/images/retreats/day-morning.jpg', 'A guest practising a handstand in the Avadiya shala, fields beyond', '', 2),
('retreats', 'card', '/images/retreats/stay-hut.jpg', 'A thatched hut raised on wooden posts in the garden', '', 3),
('retreats', 'card', '/images/retreats/food-garden.jpg', 'Coconut palms and fruit trees in the retreat garden', '', 4),
('retreats', 'card', '/images/retreats/ritual-puja.jpg', 'A puja altar with flowers, fruit and offerings', '', 5);

insert into public.faqs (page, question, answer, sort) values
('retreats', 'How long is the retreat?', 'Our current retreat runs for four days, all inclusive. One-day retreats and longer stays are coming soon. Upcoming dates are listed under “Choose your dates” on this page.', 1),
('retreats', 'What is included in the USD 250?', 'It is all inclusive: extended daily yoga, pranayama and meditation, yoga philosophy, vegetarian meals with herbal food and drinks, your accommodation, river time, guided jungle walks, our Ayurvedic gardens, tree planting, and transport from Maligawila temple.', 2),
('retreats', 'Is there Wi-Fi?', 'No, and that is the point. Avadiya is an off-grid, unplugged retreat for digital fasting and mindful living.', 3),
('retreats', 'Do I need yoga experience?', 'No. Practices are guided with variations for every level, the same way we teach at 1 World Yoga in Ella.', 4),
('retreats', 'How do I get there?', 'We collect you from Maligawila temple; that transport is included. Message us with where you are travelling from and we will help you plan the journey.', 5),
('retreats', 'How do I reserve a place?', 'Send us a WhatsApp message at +94 77 712 3511 with the retreat dates and the number of people. Bring a friend for 20% off.', 6);

commit;
