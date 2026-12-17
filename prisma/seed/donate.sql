-- Donate page: today's website content, copied from data/campaigns.ts, data/faq.ts, data/site.ts
-- and app/donate/page.tsx. Run with `yarn db:seed` after `yarn db:migrate`.
-- Safe to re-run: it clears the Donate rows first, INCLUDING RECORDED GIFTS.
-- The campaigns are the sample campaigns from data/campaigns.ts: replace them in the CMS.
-- Each campaign's current total is entered as one "opening total" gift, so the progress bars
-- stay the same; record new gifts on top of it.

begin;

delete from public.page_sections where page = 'donate';
delete from public.list_items where page = 'donate';
delete from public.faqs where page = 'donate';
delete from public.donations;
delete from public.donation_campaigns;
delete from public.donate_settings;

insert into public.donate_settings (id, bank_account_name, bank_name, bank_branch, bank_account_number, bank_note,
  gift_presets, min_gift_lkr, share_message, seo_title, seo_description)
values (1, '', '', '', '', 'Add the campaign name as the reference, and send us the slip on WhatsApp.',
  '{1000,2500,5000,10000}', 100,
  'Hi, I''d like to share your donation campaigns: {link}',
  'Donate: Tree Planting, Relief & Village Campaigns',
  'Support Avadiya''s giving campaigns in Maligawila, Sri Lanka: native tree planting, Cyclone Ditwah recovery and village projects. See how much each campaign still needs.');

insert into public.donation_campaigns (slug, title, category, summary, image_url, image_alt, image_position, goal_lkr, status,
  start_date, end_date, location, impacts, outcome, sort) values
('cyclone-ditwah-recovery', 'Cyclone Ditwah recovery', 'Relief',
  'Dry rations, clean water and home-cooked meals for families around Maligawila who are still rebuilding after Cyclone Ditwah.',
  '/images/donate/relief-kitchen.jpg', 'Amma preparing fresh coconut in the Avadiya kitchen', '50% 12%', 300000, 'active',
  null, '2027-01-31', 'Monaragala District',
  '[{"amount_lkr":1000,"label":"cooked meals for a family of five"},{"amount_lkr":2500,"label":"a week of dry rations for one family"},{"amount_lkr":10000,"label":"a water filter for a household"}]',
  '', 1),
('tree-planting-2027', 'Plant 200 native trees', 'Trees',
  'Native fruit and shade trees along the river and village paths, planted together with guests and neighbours, and cared for until they stand on their own.',
  '/images/donate/trees.jpg', 'A guest and a local volunteer planting a young tree among coconut palms', '50% 55%', 200000, 'active',
  null, '2027-02-10', 'Avadiya, Maligawila',
  '[{"amount_lkr":1000,"label":"one native sapling and a year of care"},{"amount_lkr":5000,"label":"five trees with fencing from cattle"}]',
  '', 2),
('village-herb-garden', 'A medicinal herb garden for the village', 'Community',
  'Ayurvedic plants, raised beds and a small water tank, so village families can grow their own remedies and learn the old plant knowledge together.',
  '/images/donate/herb-garden.jpg', 'A woman gathering herbs from the Avadiya garden', '50% 40%', 150000, 'active',
  null, '2027-03-31', 'Maligawila village',
  '[{"amount_lkr":1500,"label":"ten medicinal seedlings"},{"amount_lkr":7500,"label":"one raised bed, built and planted"}]',
  '', 3),
('poya-dana-2027', 'Poya dana for the village', 'Dana',
  'A shared meal on the full moon day, cooked in our kitchen and offered to monks, elders and every family who comes.',
  '/images/donate/dana.jpg', 'Guests and hosts holding plates of food in the Avadiya garden', '50% 45%', 80000, 'upcoming',
  '2027-03-01', null, 'Avadiya, Maligawila', '[]', '', 4),
('first-100-trees-2025', 'Our first 100 trees', 'Trees',
  'Where the tree planting began: guests, neighbours and the Avadiya family planting along the river bank.',
  '/images/donate/trees-2025.jpg', 'A guest pressing soil around a newly planted tree', '50% 45%', 100000, 'completed',
  null, '2025-08-31', 'Avadiya, Maligawila', '[]',
  '112 native trees planted with 40 guests and neighbours. Most are now taller than the people who planted them.', 5);

insert into public.donations (campaign_id, amount_lkr, donors, received_on, donor_name, method, note)
select c.id, v.amount, v.donors, v.received::date, 'Opening total', 'other', 'Total carried over from the website before the CMS.'
from (values
  ('cyclone-ditwah-recovery', 186500, 42, '2026-12-16'),
  ('tree-planting-2027', 145000, 31, '2026-12-16'),
  ('village-herb-garden', 38000, 9, '2026-12-16'),
  ('first-100-trees-2025', 112500, 27, '2025-08-31')
) as v(slug, amount, donors, received)
join public.donation_campaigns c on c.slug = v.slug;

insert into public.page_sections (page, key, eyebrow, title, intro, image_url, image_alt, image_position, message, visible) values
('donate', 'hero', 'Give with Avadiya', 'Small acts, shared roots',
  'Avadiya means awakening. Part of that is caring for the forest, the village and the families around us. Every campaign below shows exactly what it still needs.',
  '/images/donate/hero.jpg', 'A family planting a young tree together in the Avadiya garden', '50% 35%',
  'Hi, I''d like to know more about your donation campaigns.', true),
('donate', 'promises', '', 'How giving works', '', '', '', '', '', true),
('donate', 'campaigns', 'Open now', 'Campaigns you can give to',
  'Pick a cause, see what''s left to raise, and give any amount. Bank transfers are added to the total as soon as we confirm them.',
  '', '', '', 'No campaign is open right now. Message us on WhatsApp to hear when the next one starts.', true),
('donate', 'upcoming', 'Coming up', 'Starting soon', '', '', '', '', '', true),
('donate', 'completed', 'Thank you', 'What your gifts have done', 'Finished campaigns stay here, so you can see where the money went.', '', '', '', '', true),
('donate', 'help', 'Other ways to help', 'Give your hands, not only your rupees', '',
  '/images/donate/volunteer.jpg', 'A guest kneeling to plant a sapling in fresh soil, palms and sky behind', '50% 55%', '', true),
('donate', 'faq', 'Before you give', 'Questions about giving', 'Something else on your mind? Message us, we''re happy to explain.', '', '', '', '', true),
('donate', 'band', '', 'Want to give another way?', '', '', '', '', 'Hi, I''d like to support Avadiya''s campaigns. Could you tell me more about ', true);

insert into public.list_items (page, list_key, title, text, sort) values
('donate', 'promises', 'Every rupee, accounted for', 'Each campaign says exactly what the money buys, and we post photos once it''s done.', 1),
('donate', 'promises', 'Live, honest totals', 'Only gifts we have confirmed count towards a goal. No estimates, no pledges.', 2),
('donate', 'promises', 'Done by our own hands', 'Guests, neighbours and the Avadiya family plant, cook and build together.', 3),
('donate', 'help_ways', 'Plant with us', 'Every Avadiya retreat includes a tree planting. Join one and put a tree in the ground yourself.', 4),
('donate', 'help_ways', 'Bring what''s needed', 'Clothes, school books and dry food for relief campaigns. Message us first so we can tell you what''s most useful.', 5),
('donate', 'help_ways', 'Share a campaign', 'One message to the right friend can finish a goal. Send this page on WhatsApp.', 6);

insert into public.faqs (page, question, answer, sort) values
('donate', 'Where does my donation go?', 'Every campaign shows exactly what the money buys: saplings, rations, seedlings, a shared meal. After each event we post photos and an update, and finished campaigns stay on this page with what was done.', 1),
('donate', 'How is the “still needed” amount worked out?', 'It is the campaign goal minus the gifts we have confirmed. A bank transfer counts as soon as we see it in our account, usually within a day.', 2),
('donate', 'Can I donate from outside Sri Lanka?', 'Yes. International bank transfers work, and you can message us on WhatsApp to arrange another way. Online card payments are coming soon.', 3),
('donate', 'Will I get a receipt?', 'Yes. Once we confirm your gift we send a thank-you message with your reference and the amount.', 4),
('donate', 'What happens if a campaign raises more than its goal?', 'Anything over the goal goes to the next campaign of the same kind, for example the next tree planting. We will always say so on the campaign.', 5),
('donate', 'Can I help without giving money?', 'Of course. Join a tree planting during a retreat, bring clothes or school supplies for relief campaigns, or share a campaign with friends.', 6);

commit;
