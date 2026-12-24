-- Removes the sample donation data that the first `yarn db:seed` put on the Donate page:
-- the invented "Opening total" gifts, the 5 sample campaigns, and a promise of online card payments.
--
--   node prisma/updates/run.mts 2026-12-donate-remove-samples.sql
--
-- Keeps everything the team entered in /admin/donate:
--  * only gifts recorded as "Opening total" with the seed's note are deleted;
--  * a sample campaign is deleted only if it still has its sample title and no other gift;
--    one that was renamed, or has a real gift, is kept;
--  * the FAQ answer and Google description change only if they still have the seed's text.
-- Safe to run more than once.

begin;

delete from public.donations
where donor_name = 'Opening total'
  and note = 'Total carried over from the website before the CMS.';

delete from public.donation_campaigns c
using (values
  ('cyclone-ditwah-recovery', 'Cyclone Ditwah recovery'),
  ('tree-planting-2027', 'Plant 200 native trees'),
  ('village-herb-garden', 'A medicinal herb garden for the village'),
  ('poya-dana-2027', 'Poya dana for the village'),
  ('first-100-trees-2025', 'Our first 100 trees')
) as sample(slug, title)
where c.slug = sample.slug
  and c.title = sample.title
  and not exists (select 1 from public.donations d where d.campaign_id = c.id);

update public.faqs
set answer = 'Yes. International bank transfers work, and you can message us on WhatsApp to arrange another way.'
where page = 'donate'
  and answer = 'Yes. International bank transfers work, and you can message us on WhatsApp to arrange another way. Online card payments are coming soon.';

update public.donate_settings
set seo_description = 'Support Avadiya''s giving campaigns in Maligawila, Sri Lanka: tree planting, relief and village projects. See how much each campaign still needs.'
where seo_description = 'Support Avadiya''s giving campaigns in Maligawila, Sri Lanka: native tree planting, Cyclone Ditwah recovery and village projects. See how much each campaign still needs.';

commit;
