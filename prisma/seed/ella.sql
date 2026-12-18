-- Ella Classes page: today's website content, copied from data/*.ts.
-- Run with `yarn db:seed` after `yarn db:migrate`. Safe to re-run: it clears the Ella rows first.
-- Photos point at the images already in /public, so nothing needs uploading to start.

begin;

delete from public.page_sections where page = 'ella';
delete from public.list_items where page = 'ella';
delete from public.faqs where page = 'ella';
delete from public.page_photos where page = 'ella';
delete from public.class_sessions;
delete from public.class_events;
delete from public.class_styles;
delete from public.price_items;
delete from public.ella_settings;

insert into public.ella_settings (id, open_hours, drop_in_price_lkr, walk_ins_welcome, address_line, plus_code, map_query, directions_url,
  walking_directions, what_to_bring, facilities, payment_methods, booking_days_ahead, guide_text, max_guests, seo_title, seo_description)
values (1, '9:00 am – 8:00 pm', 3500, null, 'Wellawaya Road, Ella', 'V2FX+P3 Ella', 'V2FX+P3 Ella, Sri Lanka',
  'https://www.google.com/maps/search/?api=1&query=V2FX%2BP3%20Ella%2C%20Sri%20Lanka',
  '',
  array['Comfortable clothes you can move freely in', 'A water bottle', 'Nothing else: mats and props are provided'],
  array[]::text[], array[]::text[], 14, 'the 1 World Yoga teachers', 10,
  'Yoga Classes in Ella, Sri Lanka | 1 World Yoga',
  'Yoga classes in Ella every day at 9 am, 4 pm and 6:30 pm: Vinyasa, Hatha, Yin, Sivananda and more in an open-air shala on Wellawaya Road. All levels, mats provided. Drop-in LKR 3,500.');

insert into public.page_sections (page, key, eyebrow, title, intro, image_url, image_alt, image_position, message, visible) values
('ella', 'hero', '1 World Yoga · Ella', 'Daily yoga in Ella',
  'Three classes a day, 9 am, 4 pm and 6:30 pm, in an open-air shala among the hills and tea gardens.',
  '/images/ella/hero.jpg', 'A full yoga class in the open-air shala at 1 World Yoga, surrounded by jungle', '50% 45%',
  'Hi, I''d like to join a class on ', true),
('ella', 'reviews', '', 'What our students say', '', '', '', '', '', true),
('ella', 'book', 'Book a class', 'Choose your day and class time',
  'Every class is a drop-in, all levels welcome. Choose the class time that fits your plans in Ella, then your day.', '', '', '', '', true),
('ella', 'styles', 'What we teach', 'Authentic yoga traditions', 'Small groups and experienced teachers, in a beautiful natural setting.', '', '', '', '', true),
('ella', 'schedule', 'Class schedule', 'Weekly timetable', 'Three classes every day. All times are Sri Lanka time; each class is 90 minutes.', '', '', '', '', true),
('ella', 'events', 'Special classes', 'Workshops & special sessions', 'One-off classes on set dates. Message us to save your spot.', '', '', '', 'Hi, I''d like to join ', true),
('ella', 'prices', 'Prices', 'Drop in, or save with a class pass', 'Pay as you go for a single class, or ask us about a class pass if you''d like to practise more often.', '', '', '', '', true),
('ella', 'passes', 'Class passes', 'Practising more often?',
  'Our class passes give you a discount on the drop-in rate. Prices change with the season, so message us for today''s pass prices.', '', '', '', 'Hi, I''d like to know about your class passes. ', true),
('ella', 'join', 'How to join', 'Three easy steps', '', '/images/ella/teaching.jpg', 'A teacher guiding a student into a posture', '50% 35%', 'Hi, I''d like to join a class on ', false),
('ella', 'teachers', 'Teachers', 'Meet your teacher', '', '', '', '', '', true),
('ella', 'shala', 'The shala', 'An open-air shala in the trees',
  'A wooden deck under a thatched roof, open to the hills and tea gardens of Ella. Tap a photo to look around.', '', '', '', '', true),
('ella', 'find', 'Find us', 'On Wellawaya Road, Ella', '', '/images/ella/shala-view.jpg', 'The shala at 1 World Yoga, Ella', '', '', true),
('ella', 'faq', 'Before you book', 'Class questions', 'Anything else? Send us a message on WhatsApp, we''re happy to help.', '', '', '', '', true),
('ella', 'crosssell', 'Want to go deeper?', 'Go off the grid at Avadiya', 'Daily practice, river, jungle and garden in Maligawila.',
  '/images/home/interlude.jpg', 'The jungle river beside the Avadiya retreat', '50% 85%', 'Explore the retreat', true),
('ella', 'band', '', 'See you on the mat', '', '', '', '', 'Hi, I''d like to join a class on ', true);

insert into public.list_items (page, list_key, title, text, sort) values
('ella', 'quick_facts', 'All levels', 'Variations for every posture', 1),
('ella', 'quick_facts', 'Mats & props provided', 'Just bring yourself', 2),
('ella', 'quick_facts', 'Rain or shine', 'The shala stays dry', 3),
('ella', 'join_steps', 'Pick a class', 'Choose a time that suits your day in Ella.', 1),
('ella', 'join_steps', 'Message us', 'Send a quick WhatsApp with the day and time, and we''ll confirm your class.', 2),
('ella', 'join_steps', 'Arrive a little early', 'Come 10 minutes before class to settle in. Mats and props are ready for you.', 3);

insert into public.class_styles (slug, name, description, image_url, image_alt, sort) values
('hatha', 'Hatha', 'Steady, mindful postures and breath. The foundation of every practice.', '/images/ella/style-hatha.jpg', 'Triangle pose in the open-air shala', 1),
('vinyasa', 'Vinyasa', 'Breath-led flowing sequences that build heat, strength and focus.', '/images/ella/style-vinyasa.jpg', 'Dancer pose against the green hills', 2),
('yin', 'Yin', 'Long, quiet holds that soften deep tissue and calm the mind.', '/images/ella/style-yin.jpg', 'Students resting in a long forward fold', 3),
('sivananda', 'Sivananda', 'The classical sequence: sun salutations, twelve postures, relaxation.', '/images/ella/style-sivananda.jpg', 'A teacher guiding students in shoulder stand', 4),
('authentic', 'Authentic Yoga', 'A traditional, well-rounded practice of postures, breath and relaxation.', '/images/ella/teaching.jpg', 'A teacher guiding a student into a posture', 5),
('slow-flow', 'Slow Flow', 'Gentle, unhurried movement with the breath. A soft way to end the day.', '/images/ella/shala-savasana.jpg', 'Students resting in savasana at the end of class', 6);

-- Sound journeys aren't running at the moment: kept, but hidden (tick "Show on the site" in /admin/ella to bring them back).
insert into public.class_styles (slug, name, description, image_url, image_alt, bookable, published, sort) values
('sound', 'Sound journeys', 'Lie back and let the sound of singing bowls wash over you.', '/images/ella/style-sound.jpg', 'A sound journey with singing bowls, guests resting on mats', false, false, 7);

-- Weekly timetable (from the printed 1 World Yoga timetable). One row per class and start time.
insert into public.class_sessions (style_id, name, days, start_time, duration_min, level, sort)
select s.id, v.name, v.days, v.start_time, 90, 'All levels', v.sort
from (values
  ('vinyasa',   'Vinyasa',        array['Mon','Tue','Wed','Sat','Sun'], '09:00', 1),
  ('hatha',     'Hatha Flow',     array['Thu'],                         '09:00', 2),
  ('authentic', 'Authentic Yoga', array['Fri'],                         '09:00', 3),
  ('hatha',     'Hatha',          array['Mon'],                         '16:00', 4),
  ('authentic', 'Authentic Yoga', array['Tue','Thu','Sat','Sun'],       '16:00', 5),
  ('hatha',     'Hatha Flow',     array['Wed','Fri'],                   '16:00', 6),
  ('yin',       'Yin & Sound',    array['Mon','Wed','Sun'],             '18:30', 7),
  ('sivananda', 'Sivananda',      array['Tue'],                         '18:30', 8),
  ('slow-flow', 'Slow Flow',      array['Thu','Sat'],                   '18:30', 9),
  ('hatha',     'Hatha',          array['Fri'],                         '18:30', 10)
) as v(style_slug, name, days, start_time, sort)
join public.class_styles s on s.slug = v.style_slug;

insert into public.price_items (name, price_lkr, unit, description, featured, sort) values
('Drop-in class', 3500, 'per class', 'Any class on the timetable. Mats and props included.', true, 1);

insert into public.page_photos (page, section, image_url, image_alt, size, sort) values
('ella', 'shala', '/images/ella/shala-mats.jpg', 'Mats laid out in the empty open-air shala, ready for class', 'large', 1),
('ella', 'shala', '/images/ella/shala-mist.jpg', 'The edge of the shala on a misty morning, potted plants on the wooden deck', 'tall', 2),
('ella', 'shala', '/images/ella/shala-view.jpg', 'The thatched shala opening onto green hills and prayer flags', '', 3),
('ella', 'shala', '/images/ella/shala-path.jpg', 'A stone path winding through the jungle garden to the shala', '', 4),
('ella', 'shala', '/images/ella/shala-savasana.jpg', 'Students resting in savasana at the end of class', 'wide', 5),
('ella', 'shala', '/images/ella/shala-garden.jpg', 'The garden path below the shala, lush with ferns and palms', 'wide', 6);

insert into public.faqs (page, question, answer, sort) values
('ella', 'Are classes good for beginners and advanced students?', 'Yes. Our lessons are suitable for all levels of experience: you are guided through different variations of each posture to meet yourself where you are.', 1),
('ella', 'How much is a class?', 'A drop-in class is LKR 3,500, mats and props included. If you''d like to practise more often, ask us about class passes: they give a discount on the drop-in rate.', 2),
('ella', 'Are yoga mats provided?', 'Yes, yoga mats and props are provided.', 3),
('ella', 'What clothes should I wear?', 'Any comfortable clothing that lets you move freely, without restriction.', 4),
('ella', 'Do classes go ahead when it rains?', 'Yes. We enjoy practising during the rainy times and stay dry inside the yoga shala.', 5),
('ella', 'Where is the shala?', 'On Wellawaya Road in Ella (Google Maps plus code V2FX+P3 Ella). Classes run every day at 9:00 am, 4:00 pm and 6:30 pm.', 6);

-- Teachers: only add Christina if she isn't there yet (people is shared with Our Story).
insert into public.people (name, role, bio, photo_url, photo_alt, show_on_ella, show_on_story, sort)
select 'Christina', 'Lead Yoga Teacher & Facilitator',
  'Christina leads the yoga and wellness programmes at 1 World Yoga and Avadiya, guiding daily classes, retreats and immersive experiences. Her classes meet every student where they are, with variations for each posture.',
  '/images/home/christina.jpg', 'Christina, lead yoga teacher at 1 World Yoga, Ella, in a triangle pose in the open-air shala', true, true, 1
where not exists (select 1 from public.people where name = 'Christina');

commit;
