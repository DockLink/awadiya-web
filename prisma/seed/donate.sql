-- Donate page: page text, giving settings and FAQ. Run with `yarn db:seed` after `yarn db:migrate`
-- (seed.mts skips it once the Donate page has content).
-- It clears the Donate rows first, INCLUDING RECORDED GIFTS: never run it by hand on a live database.
-- No campaigns or gifts are seeded: add real campaigns in /admin/donate and record each gift there,
-- so every total on the page is real. Bank details are left empty until the team enters them.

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
  'Support Avadiya''s giving campaigns in Maligawila, Sri Lanka: tree planting, relief and village projects. See how much each campaign still needs.');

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
('donate', 'Can I donate from outside Sri Lanka?', 'Yes. International bank transfers work, and you can message us on WhatsApp to arrange another way.', 3),
('donate', 'Will I get a receipt?', 'Yes. Once we confirm your gift we send a thank-you message with your reference and the amount.', 4),
('donate', 'What happens if a campaign raises more than its goal?', 'Anything over the goal goes to the next campaign of the same kind, for example the next tree planting. We will always say so on the campaign.', 5),
('donate', 'Can I help without giving money?', 'Of course. Join a tree planting during a retreat, bring clothes or school supplies for relief campaigns, or share a campaign with friends.', 6);

commit;
