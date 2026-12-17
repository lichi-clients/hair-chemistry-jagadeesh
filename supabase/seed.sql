-- seed.sql
-- Idempotent seed data for Hair Chemistry – Unisex Family Salon.
-- References committed files in /public/media so running twice never duplicates
-- rows or overwrites admin edits.

INSERT INTO public.site_settings (
  id,
  phone_display,
  whatsapp_number,
  hours,
  instagram_enabled,
  instagram_handle,
  time_slots,
  hero_title,
  hero_subtitle,
  about_teaser
)
VALUES (
  1,
  '+91 73867 56916',
  '917386756916',
  '',
  false,
  'hair_chemistry_jagadhish',
  ARRAY['10:00 AM', '11:30 AM', '1:00 PM', '3:00 PM', '4:30 PM', '6:00 PM', '7:30 PM'],
  'Thoughtful hair craft for the whole family',
  'Hair Chemistry – Unisex Family Salon near Benz Circle, Vijayawada. Clean haircuts, beard shaping, hair design, smoothing, and occasion styling.',
  'Located on Polyclinic Road near Benz Circle, Hair Chemistry – Unisex Family Salon welcomes men, women, and families with attentive, unhurried hair care.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.services (
  id, slug, name, category, description, price_label, image_url, image_alt, is_popular, is_visible, sort_order
)
VALUES
  (
    'srv-men-haircut',
    'haircut-and-styling',
    'Haircut & Styling',
    'Men',
    'Tailored cuts, tapers, and clean blow-dry styling suited to your hair texture and daily routine.',
    'Ask for price',
    '/media/photos/mens-haircut-styling.webp',
    'Stylist finishing a men''s haircut and styling session at Hair Chemistry',
    true,
    true,
    1
  ),
  (
    'srv-men-beard',
    'beard-trim-and-shaping',
    'Beard Trim & Shaping',
    'Men',
    'Crisp neckline detailing, cheek-line shaping, and balanced beard grooming.',
    'Ask for price',
    '/media/photos/hero-mens-styling.webp',
    'Men''s hair and grooming styling by the window at Hair Chemistry',
    true,
    true,
    2
  ),
  (
    'srv-men-line-art',
    'hair-design-line-art',
    'Hair Design / Line Art',
    'Men',
    'Precision razor and clipper geometric line work shaped cleanly at the nape or sides.',
    'Ask for price',
    '/media/photos/mens-hair-design.webp',
    'Geometric V line art hair design at Hair Chemistry',
    false,
    true,
    3
  ),
  (
    'srv-women-curls',
    'hair-styling-and-curls',
    'Hair Styling & Curls',
    'Women',
    'Defined long curls, soft waves, or sleek blowouts styled for everyday outings and celebrations.',
    'Ask for price',
    '/media/photos/womens-long-curls.webp',
    'Defined long spiral curls styled at Hair Chemistry',
    true,
    true,
    4
  ),
  (
    'srv-women-smoothing',
    'permanent-smoothing',
    'Permanent Smoothing',
    'Women',
    'Frizz-taming smoothing treatment for softer, more manageable, natural-looking fall.',
    'Ask for price',
    '/media/photos/smoothing-before-after.webp',
    'Before and after permanent smoothing result on long hair',
    true,
    true,
    5
  ),
  (
    'srv-women-straightening',
    'permanent-straightening',
    'Permanent Straightening',
    'Women',
    'Sleek, pin-straight finish with careful sectioning and post-service care guidance.',
    'Ask for price',
    '/media/photos/womens-hair-styling.webp',
    'Stylist finishing women''s hair styling at Hair Chemistry',
    false,
    true,
    6
  ),
  (
    'srv-occasion-bridal',
    'bridal-and-occasion-hairstyling',
    'Bridal & Occasion Hairstyling',
    'Occasion',
    'Traditional floral braids, veil pinning, and event-ready hairstyles for weddings and family functions.',
    'Ask for price',
    '/media/photos/bridal-veil-styling.webp',
    'Bridal hairstyling with white veil and tiara',
    true,
    true,
    7
  ),
  (
    'srv-care-wash',
    'hair-wash',
    'Hair Wash',
    'Care',
    'Refreshing scalp cleanse and conditioning wash before or after your cut or styling session.',
    'Ask for price',
    '/media/posters/grooming-hairwash-poster.webp',
    'Grooming and hair care session inside Hair Chemistry',
    false,
    true,
    8
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.gallery_items (
  id, title, category, media_type, media_url, poster_url, alt, aspect, featured_home, sort_order
)
VALUES
  (
    'gal-photo-men-1',
    'Men''s Styling Session',
    'Men',
    'photo',
    '/media/photos/hero-mens-styling.webp',
    NULL,
    'Stylist finishing men''s hair at Hair Chemistry near Polyclinic Road',
    'portrait',
    true,
    1
  ),
  (
    'gal-photo-men-2',
    'Men''s Taper & Volume Cut',
    'Men',
    'photo',
    '/media/photos/mens-haircut-styling.webp',
    NULL,
    'Stylist shaping a men''s taper cut at Hair Chemistry',
    'portrait',
    false,
    2
  ),
  (
    'gal-photo-men-3',
    'Geometric Line Art',
    'Men',
    'photo',
    '/media/photos/mens-hair-design.webp',
    NULL,
    'Clean geometric V line art hair design on back of head',
    'portrait',
    true,
    3
  ),
  (
    'gal-photo-men-4',
    'In-Salon Cut Collage',
    'Men',
    'photo',
    '/media/photos/about-salon-collage.webp',
    NULL,
    'Haircut collage inside Hair Chemistry Unisex Family Salon',
    'square',
    false,
    4
  ),
  (
    'gal-photo-women-1',
    'Defined Long Curls',
    'Women',
    'photo',
    '/media/photos/womens-long-curls.webp',
    NULL,
    'Long glossy curls styled at Hair Chemistry',
    'portrait',
    true,
    5
  ),
  (
    'gal-photo-women-2',
    'Soft Layered Blowout',
    'Women',
    'photo',
    '/media/photos/womens-hair-styling.webp',
    NULL,
    'Stylist working on women''s layered hair styling',
    'square',
    false,
    6
  ),
  (
    'gal-photo-women-3',
    'Permanent Smoothing Before & After',
    'Women',
    'photo',
    '/media/photos/smoothing-before-after.webp',
    NULL,
    'Before and after permanent smoothing result',
    'square',
    false,
    7
  ),
  (
    'gal-photo-occasion-1',
    'Bridal Veil Hairstyling',
    'Bridal & Occasion',
    'photo',
    '/media/photos/bridal-veil-styling.webp',
    NULL,
    'Bride with white veil and styled hair',
    'portrait',
    false,
    8
  ),
  (
    'gal-photo-occasion-2',
    'Traditional Floral Updo',
    'Bridal & Occasion',
    'photo',
    '/media/photos/bridal-floral-styling.webp',
    NULL,
    'Traditional bridal hairstyling with floral accent',
    'square',
    true,
    9
  ),
  (
    'gal-photo-occasion-3',
    'Jasmine Braid Styling',
    'Bridal & Occasion',
    'photo',
    '/media/photos/occasion-jasmine-braid.webp',
    NULL,
    'Bridal braided hairstyle adorned with jasmine flowers',
    'square',
    false,
    10
  ),
  (
    'gal-video-1',
    'Bridal Hairstyling Reel',
    'Bridal & Occasion',
    'video',
    '/media/videos/bridal-hairstyling-reel.mp4',
    '/media/posters/bridal-hairstyling-poster.webp',
    'Bridal hairstyling and veil pinning reel',
    'portrait',
    true,
    11
  ),
  (
    'gal-video-2',
    'Grooming & Hair Care Session',
    'Men',
    'video',
    '/media/videos/grooming-hairwash-reel.mp4',
    '/media/posters/grooming-hairwash-poster.webp',
    'Men''s hair wash, beard trim, and grooming session',
    'portrait',
    true,
    12
  ),
  (
    'gal-video-3',
    'Permanent Straightening Reel',
    'Women',
    'video',
    '/media/videos/permanent-straightening-reel.mp4',
    '/media/posters/permanent-straightening-poster.webp',
    'Permanent hair straightening treatment reel',
    'portrait',
    true,
    13
  ),
  (
    'gal-video-4',
    'Men''s Pompadour & Fade',
    'Men',
    'video',
    '/media/videos/mens-pompadour-reel.mp4',
    '/media/posters/mens-pompadour-poster.webp',
    'Men''s pompadour haircut and side fade showcase',
    'portrait',
    true,
    14
  ),
  (
    'gal-video-5',
    'Men''s Fade & Hold Finish',
    'Men',
    'video',
    '/media/videos/mens-styling-spray-reel.mp4',
    '/media/posters/mens-styling-spray-poster.webp',
    'Blow-dry and styling spray finish on a men''s fade',
    'portrait',
    false,
    15
  ),
  (
    'gal-video-6',
    'Side-Part Fade Angles',
    'Men',
    'video',
    '/media/videos/mens-fade-collage-reel.mp4',
    '/media/posters/mens-fade-collage-poster.webp',
    'Four-angle look at a men''s side-part haircut and beard trim',
    'portrait',
    false,
    16
  )
ON CONFLICT DO NOTHING;

-- After creating your first Supabase Auth user, allow-list them here:
-- INSERT INTO public.admin_users (email, is_active)
-- VALUES ('your-admin-email@example.com', true)
-- ON CONFLICT (email) DO NOTHING;
