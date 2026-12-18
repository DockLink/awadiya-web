-- Client feedback, December 2026: timetable-based class booking, class passes, copy changes.
-- For a database that was already seeded. Safe to re-run and it keeps edits made in /admin:
-- rows are only added when missing, and text is only replaced where it still has the old wording.
-- (A fresh database gets all of this from prisma/seed/*.sql.)
--
-- Run: node prisma/updates/run.mts 2026-12-client-feedback.sql

begin;

-- ---------- Ella: class types ----------
insert into public.class_styles (slug, name, description, image_url, image_alt, sort) values
('authentic', 'Authentic Yoga', 'A traditional, well-rounded practice of postures, breath and relaxation.', '/images/ella/teaching.jpg', 'A teacher guiding a student into a posture', 5),
('slow-flow', 'Slow Flow', 'Gentle, unhurried movement with the breath. A soft way to end the day.', '/images/ella/shala-savasana.jpg', 'Students resting in savasana at the end of class', 6)
on conflict (slug) do nothing;

-- Sound journeys aren't running at the moment: hide them (kept, so they can be shown again later).
update public.class_styles set published = false, bookable = false, sort = 7 where slug = 'sound';

-- ---------- Ella: weekly timetable (only if there is none yet) ----------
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
join public.class_styles s on s.slug = v.style_slug
where not exists (select 1 from public.class_sessions);

-- ---------- Ella: page text ----------
update public.page_sections set intro = 'Three classes a day, 9 am, 4 pm and 6:30 pm, in an open-air shala among the hills and tea gardens.'
where page = 'ella' and key = 'hero' and intro = 'Hatha, Vinyasa, Yin & Sivananda in an open-air shala among the hills and tea gardens.';

update public.page_sections set title = 'Choose your day and class time',
  intro = 'Every class is a drop-in, all levels welcome. Choose the class time that fits your plans in Ella, then your day.'
where page = 'ella' and key = 'book' and title = 'Choose your class and day';

update public.page_sections set title = 'Weekly timetable', intro = 'Three classes every day. All times are Sri Lanka time; each class is 90 minutes.'
where page = 'ella' and key = 'schedule' and title = 'Find your class';

update public.page_sections set title = 'Drop in, or save with a class pass',
  intro = 'Pay as you go for a single class, or ask us about a class pass if you''d like to practise more often.'
where page = 'ella' and key = 'prices' and title = 'Simple, pay-as-you-go';

insert into public.page_sections (page, key, eyebrow, title, intro, message, visible) values
('ella', 'passes', 'Class passes', 'Practising more often?',
  'Our class passes give you a discount on the drop-in rate. Prices change with the season, so message us for today''s pass prices.',
  'Hi, I''d like to know about your class passes. ', true)
on conflict (page, key) do nothing;

update public.page_sections set title = 'Go off the grid at Avadiya'
where page = 'ella' and key = 'crosssell' and title = 'Four days off the grid at Avadiya';

update public.price_items set description = 'Any class on the timetable. Mats and props included.'
where description = 'Any class on the schedule. Mats and props included.';

update public.faqs set answer = 'A drop-in class is LKR 3,500, mats and props included. If you''d like to practise more often, ask us about class passes: they give a discount on the drop-in rate.'
where page = 'ella' and answer = 'A drop-in class is LKR 3,500. Mats and props are included.';

update public.faqs set answer = 'On Wellawaya Road in Ella (Google Maps plus code V2FX+P3 Ella). Classes run every day at 9:00 am, 4:00 pm and 6:30 pm.'
where page = 'ella' and answer = 'On Wellawaya Road in Ella (Google Maps plus code V2FX+P3 Ella). We are open daily from 9:00 am to 8:00 pm.';

update public.ella_settings set seo_description = 'Yoga classes in Ella every day at 9 am, 4 pm and 6:30 pm: Vinyasa, Hatha, Yin, Sivananda and more in an open-air shala on Wellawaya Road. All levels, mats provided. Drop-in LKR 3,500.'
where seo_description = 'Daily Hatha, Vinyasa, Yin & Sivananda yoga in an open-air shala on Wellawaya Road, Ella. All levels, mats provided. Drop-in LKR 3,500.';

-- ---------- Retreats (Avadiya) ----------
update public.page_sections set title = 'Step off the grid'
where page = 'retreats' and key = 'hero' and title = 'Four days off the grid';

update public.page_sections set intro = 'Gift yourself the gift of presence. Yoga, meditation, river and jungle in an off-grid sanctuary in Maligawila, Sri Lanka.'
where page = 'retreats' and key = 'hero' and intro = 'Gift yourself the gift of presence. Yoga, meditation, river and jungle in an off-grid sanctuary in Sri Lanka''s deep south.';

update public.page_sections set eyebrow = 'Itinerary'
where page = 'retreats' and key = 'itinerary' and eyebrow = 'The four days';

update public.list_items set text = 'Off the grid and unplugged: days of digital fasting and mindfulness.'
where page = 'retreats' and list_key = 'who_points' and text = 'Off the grid and unplugged: four days of digital fasting and mindfulness.';

update public.faqs set answer = 'Our current retreat runs for four days, all inclusive. One-day retreats and longer stays are coming soon. Upcoming dates are listed under “Choose your dates” on this page.'
where page = 'retreats' and answer = 'Four days, all inclusive. Upcoming dates are listed under “Choose your dates” on this page.';

update public.retreat_settings set what_to_bring = what_to_bring || array['A power bank for your phone, if you have one']
where not exists (select 1 from unnest(what_to_bring) w where w ilike '%power bank%' or w ilike '%battery%');

update public.retreat_settings set seo_title = 'Off-Grid Yoga Retreats in Sri Lanka | Avadiya, Maligawila'
where seo_title = '4-Day Off-Grid Yoga Retreat in Sri Lanka | Avadiya, Maligawila';

update public.retreat_settings set seo_description = replace(seo_description, 'Unplugged 4-day jungle retreat:', 'Unplugged jungle retreats:')
where seo_description like 'Unplugged 4-day jungle retreat:%';

commit;
