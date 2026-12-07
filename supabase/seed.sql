-- Forma seed data (idempotent)
-- Seeds default settings, 8 starter templates, 22 features, 3 packages,
-- package-feature mappings, payment methods, FAQs, and info/legal pages.

-- 1. Settings
insert into public.settings (key, value, is_public, description) values
  ('business_name', '"Forma"'::jsonb, true, 'Brand name shown across public site'),
  ('tagline_bn', '"Design yours. We build it."'::jsonb, true, 'Bangla tagline'),
  ('tagline_en', '"Design yours. We build it."'::jsonb, true, 'English tagline'),
  ('logo_primary_url', '"/brand/svg/forma-logo-primary.svg"'::jsonb, true, 'Header light logo path'),
  ('logo_dark_url', '"/brand/svg/forma-logo-on-dark.svg"'::jsonb, true, 'Footer dark logo path'),
  ('favicon_url', '"/favicon/favicon.svg"'::jsonb, true, 'Site favicon path'),
  ('primary_color', '"#E8590C"'::jsonb, true, 'Primary brand accent color'),
  ('ink_color', '"#121829"'::jsonb, true, 'Primary dark ink color'),
  ('paper_color', '"#F5F3F0"'::jsonb, true, 'Background paper color'),
  ('phone', '"+880 1700-000000"'::jsonb, true, 'Public support phone number'),
  ('whatsapp_number', '"8801700000000"'::jsonb, true, 'WhatsApp number without +'),
  ('messenger_url', '"https://m.me/forma"'::jsonb, true, 'Facebook Messenger URL'),
  ('email', '"hello@forma.com.bd"'::jsonb, true, 'Public contact email'),
  ('address_bn', '"ঢাকা, বাংলাদেশ"'::jsonb, true, 'Address in Bangla'),
  ('address_en', '"Dhaka, Bangladesh"'::jsonb, true, 'Address in English'),
  ('facebook_url', '"https://facebook.com"'::jsonb, true, 'Facebook page URL'),
  ('instagram_url', '"https://instagram.com"'::jsonb, true, 'Instagram profile URL'),
  ('office_hours_bn', '"শনি – বৃহস্পতি, সকাল ১০টা – রাত ৮টা"'::jsonb, true, 'Office hours in Bangla'),
  ('office_hours_en', '"Sat – Thu, 10:00 AM – 8:00 PM"'::jsonb, true, 'Office hours in English'),
  ('advance_percent', '50'::jsonb, true, 'Advance payment percentage required at order'),
  ('default_delivery_days', '4'::jsonb, true, 'Default website delivery estimate in days'),
  ('pay_later_enabled', 'true'::jsonb, true, 'Allow customers to choose pay after discussion'),
  ('seo_title_bn', '"Forma — আপনার ফেসবুক পেজের অর্ডার এখন নিজের ওয়েবসাইটে"'::jsonb, true, 'Default SEO title (bn)'),
  ('seo_title_en', '"Forma — Design yours. We build it."'::jsonb, true, 'Default SEO title (en)'),
  ('seo_description_bn', '"পছন্দের টেমপ্লেট কাস্টমাইজ করুন, ফিচার বেছে নিন — আমরাই আপনার ব্যবসার সম্পূর্ণ ই-কমার্স ওয়েবসাইট তৈরি করে দেব।"'::jsonb, true, 'Default SEO description (bn)'),
  ('seo_description_en', '"Customize a ready-made store template in minutes and let Forma build your complete e-commerce website."'::jsonb, true, 'Default SEO description (en)'),
  ('meta_pixel_id', '""'::jsonb, true, 'Meta Pixel ID (optional)'),
  ('ga4_id', '""'::jsonb, true, 'Google Analytics 4 measurement ID (optional)'),
  ('capi_access_token', '""'::jsonb, false, 'Server-only Meta Conversions API token'),
  (
    'master_build_prompt',
    to_jsonb(
      E'You are a senior web developer. Build a complete, production-ready e-commerce website for a Bangladeshi small business. Order {{order_code}}.\n\nBUSINESS: {{business_name}} — "{{tagline}}" ({{business_type}}). Contact: {{contact_info}}. Social: {{social_links}}.\n\nDESIGN: Base it on the "{{template_name}}" layout. {{template_snippet}} Brand colours: {{brand_colors}}. Fonts: {{fonts}}. Logo: {{logo_url}}. Hero: {{hero}}. Home page sections in this order: {{home_sections}}.\n\nPAGES: {{pages}}. Policies: {{policies}}.\n\nCATALOGUE: Categories: {{categories}}. Sample products: {{sample_products}}.\n\nFEATURES (all required, working end to end):\n{{features_list}}\n{{feature_snippets}}\n\nPAYMENTS shown at checkout: {{payment_methods_for_site}}. Delivery charges: {{delivery_zones}}.\n\nLANGUAGES: {{languages}}. DOMAIN: {{domain}}.\n\nCUSTOMER NOTES: {{customer_notes}}. FILES: {{uploads}}.\n\nRequirements: mobile-first (perfect at 360 px), fast (Lighthouse 90+), Bangla text and ৳ prices, an admin dashboard for the shop owner to manage products, orders, delivery charges and payment numbers, order notifications by email, SEO basics, secure forms, and a short owner guide in Bangla.'::text
    ),
    false,
    'Master AI build prompt template with placeholders'
  )
on conflict (key) do update set
  value = excluded.value,
  is_public = excluded.is_public,
  description = excluded.description;

-- 2. Starter Templates (8 categories)
insert into public.templates (
  slug, name_bn, name_en, description_bn, description_en,
  shop_type, style_tags, thumbnail, default_config, included_pages,
  base_price, prompt_snippet, is_active, is_featured, is_new, sort_order
) values
  (
    'fashion-clothing',
    'বুটিক ও ক্লথিং স্টোর',
    'Fashion & Clothing',
    'শাড়ি, পাঞ্জাবি, কুর্তি ও ফ্যাশন ব্র্যান্ডের জন্য এডিটোরিয়াল লুকের স্টোর।',
    'Editorial lookbook store tailored for sarees, panjabis, modest wear, and apparel brands.',
    'fashion',
    array['editorial', 'clean', 'lookbook'],
    '/templates/fashion-clothing.svg',
    '{"primaryColor":"#121829","accentColor":"#E8590C","fontPair":"modern-bangla","heroTitle":"ঈদ ও প্রতিদিনের স্টাইলিশ কালেকশন","heroSubtitle":"হাতে বাছাই করা কাপড়, সারা দেশে দ্রুত হোম ডেলিভারি।","homeSections":["hero","categories","featured","offers","reviews","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2999,
    'Use an airy fashion lookbook grid with 3:4 portrait product cards, quick size tags, and collection banners.',
    true, true, false, 1
  ),
  (
    'cosmetics-beauty',
    'স্কিনকেয়ার ও বিউটি শপ',
    'Cosmetics & Beauty',
    'স্কিনকেয়ার, কসমেটিক্স ও অর্গানিক বিউটি প্রোডাক্টের জন্য স্নিগ্ধ ডিজাইন।',
    'Clean, high-trust storefront for skincare, makeup, and organic beauty brands.',
    'cosmetics',
    array['soft', 'minimal', 'trusted'],
    '/templates/cosmetics-beauty.svg',
    '{"primaryColor":"#9D4EDD","accentColor":"#E8590C","fontPair":"classic-bangla","heroTitle":"অথেনটিক স্কিনকেয়ার, সরাসরি আপনার হাতে","heroSubtitle":"১০০% অরিজিনাল প্রোডাক্ট ও সহজ রিটার্ন সুবিধা।","homeSections":["hero","categories","featured","reviews","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2999,
    'Feature soft pastel surfaces, ingredient/skin-type highlight badges, and prominent authenticity trust blocks.',
    true, true, true, 2
  ),
  (
    'homemade-food',
    'ঘরোয়া খাবার ও বেকারি',
    'Home-made Food & Bakery',
    'হোমমেড কেক, আচার, ফ্রোজেন ফুড ও ক্যাটারিংয়ের জন্য উষ্ণ ডিজাইন।',
    'Warm, appetizing storefront for home kitchens, bakeries, pickles, and meal boxes.',
    'food',
    array['warm', 'appetizing', 'local'],
    '/templates/homemade-food.svg',
    '{"primaryColor":"#B45309","accentColor":"#E8590C","fontPair":"warm-bangla","heroTitle":"ঘরের স্বাদে তাজা কেক ও খাবার","heroSubtitle":"অর্ডার করলেই ফ্রেশ তৈরি করে পৌঁছে দেওয়া হয়।","homeSections":["hero","featured","categories","offers","reviews","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2499,
    'Highlight freshness notes, pre-order timing, weight/serving options, and warm appetizing typography.',
    true, true, false, 3
  ),
  (
    'gadgets-electronics',
    'গ্যাজেট ও টেক শপ',
    'Gadgets & Electronics',
    'স্মার্টওয়াচ, ইয়ারবাড, মোবাইল অ্যাক্সেসরিজের জন্য আধুনিক টেক স্টোর।',
    'Sharp specification-first storefront for earbuds, smartwatches, and mobile accessories.',
    'gadgets',
    array['tech', 'bold', 'spec-ready'],
    '/templates/gadgets-electronics.svg',
    '{"primaryColor":"#0F172A","accentColor":"#E8590C","fontPair":"tech-clean","heroTitle":"স্মার্ট গ্যাজেট ও অফিশিয়াল ওয়ারেন্টি","heroSubtitle":"সেরা দামে আসল অ্যাক্সেসরিজ ও ক্যাশ অন ডেলিভারি।","homeSections":["hero","categories","featured","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3499,
    'Use crisp spec pills, warranty badges, comparison-friendly product cards, and high-contrast dark hero blocks.',
    true, false, true, 4
  ),
  (
    'jewellery-accessories',
    'জুয়েলারি ও অ্যাক্সেসরিজ',
    'Jewellery & Accessories',
    'অ্যান্টিক গহনা, চুড়ি, ঘড়ি ও ব্যাগের জন্য এলিগ্যান্ট শোরুম লেআউট।',
    'Refined boutique showcase for jewellery, watches, bags, and accessories.',
    'jewellery',
    array['elegant', 'luxury', 'refined'],
    '/templates/jewellery-accessories.svg',
    '{"primaryColor":"#78350F","accentColor":"#D97706","fontPair":"editorial-serif","heroTitle":"হাতে গড়া গহনার অনন্য সংগ্রহ","heroSubtitle":"প্রতিটি অনুষ্ঠানের জন্য যত্নে তৈরি ডিজাইন।","homeSections":["hero","featured","categories","about","reviews","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2999,
    'Prioritize clean square gallery tiles, delicate borders, gift-note support, and close-up product imagery.',
    true, false, false, 5
  ),
  (
    'kids-baby',
    'কিডস ও বেবি শপ',
    'Kids & Baby',
    'শিশুদের পোশাক, খেলনা ও বেবি কেয়ার পণ্যের জন্য প্রাণবন্ত ও নিরাপদ স্টোর।',
    'Playful yet organized store for kids clothing, educational toys, and baby essentials.',
    'kids',
    array['friendly', 'bright', 'organized'],
    '/templates/kids-baby.svg',
    '{"primaryColor":"#0284C7","accentColor":"#E8590C","fontPair":"friendly-round","heroTitle":"সোনামণিদের জন্য নিরাপদ ও আরামদায়ক পণ্য","heroSubtitle":"বয়স অনুযায়ী ক্যাটাগরি ও সহজ সাইজ গাইড।","homeSections":["hero","categories","featured","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2499,
    'Organize products by age group badges, use cheerful rounded cards, and keep navigation super clear for parents.',
    true, false, false, 6
  ),
  (
    'grocery-daily',
    'গ্রোসারি ও অর্গানিক ফুড',
    'Grocery & Daily Needs',
    'মধু, ঘি, মসলা, চাল ও নিত্যপণ্যের দ্রুত অর্ডার করার স্টোর।',
    'Fast-add catalog store for organic honey, ghee, spices, and everyday groceries.',
    'grocery',
    array['fast-add', 'catalog', 'practical'],
    '/templates/grocery-daily.svg',
    '{"primaryColor":"#15803D","accentColor":"#E8590C","fontPair":"modern-bangla","heroTitle":"খাঁটি ঘি, মধু ও নিত্যপ্রয়োজনীয় পণ্য","heroSubtitle":"এক ক্লিকে কার্টে যোগ করুন, ঘরে বসে ডেলিভারি পান।","homeSections":["hero","categories","featured","offers","faq","about"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2499,
    'Optimize for quick-add buttons directly on product cards, weight selector chips (250g/500g/1kg), and dense mobile grid.',
    true, false, false, 7
  ),
  (
    'gift-handicraft',
    'গিফট বক্স ও হস্তশিল্প',
    'Gift & Handicraft',
    'কাস্টম গিফট হ্যাম্পার, ক্রাফট ও দেশীয় হস্তশিল্পের গল্পসমৃদ্ধ স্টোর।',
    'Story-driven storefront for custom gift hampers, crafts, and handmade decor.',
    'gifts',
    array['craft', 'story', 'custom-gift'],
    '/templates/gift-handicraft.svg',
    '{"primaryColor":"#9A3412","accentColor":"#E8590C","fontPair":"warm-bangla","heroTitle":"প্রিয়জনের জন্য কাস্টম গিফট ও ক্রাফট","heroSubtitle":"আপনার বার্তাসহ সুন্দর প্যাকিংয়ে ডেলিভারি।","homeSections":["hero","featured","categories","about","reviews","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    2999,
    'Include gift-message field on product/checkout, artisan story block, and curated occasion categories.',
    true, false, true, 8
  )
on conflict (slug) do update set
  name_bn = excluded.name_bn,
  name_en = excluded.name_en,
  description_bn = excluded.description_bn,
  description_en = excluded.description_en,
  shop_type = excluded.shop_type,
  style_tags = excluded.style_tags,
  thumbnail = excluded.thumbnail,
  default_config = excluded.default_config,
  included_pages = excluded.included_pages,
  base_price = excluded.base_price,
  prompt_snippet = excluded.prompt_snippet,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured,
  is_new = excluded.is_new,
  sort_order = excluded.sort_order;

-- 3. Features (22 seeded features grouped by purpose)
insert into public.features (
  slug, name_bn, name_en, description_bn, description_en,
  group_key, icon, addon_price, prompt_snippet, is_popular, is_active, sort_order
) values
  ('product-catalogue', 'ক্যাটাগরি ও সার্চসহ পণ্য ক্যাটালগ', 'Product catalogue with categories and search', 'ক্রেতারা সহজে ক্যাটাগরি ও সার্চ দিয়ে পণ্য খুঁজে পাবেন।', 'Customers browse products by category and instant search.', 'selling', 'grid', 0, 'Build a searchable product catalog with category filtering and sorting.', false, true, 1),
  ('cart-checkout', 'কার্ট ও চেকআউট সিস্টেম', 'Cart and checkout', 'একাধিক পণ্য কার্টে যোগ করে একসাথে অর্ডার করার সুবিধা।', 'Persistent shopping cart and mobile-friendly single-page checkout.', 'selling', 'shopping-bag', 0, 'Implement persistent cart state and streamlined checkout.', false, true, 2),
  ('product-variants', 'সাইজ, রঙ ও স্টক কাউন্ট', 'Product variants and stock count', 'প্রতিটি পণ্যের সাইজ, রঙ ও স্টক সংখ্যা দেখানো ও নিয়ন্ত্রণ করা।', 'Support size/color options with per-variant stock tracking.', 'selling', 'layers', 500, 'Add product variants (size, color) and automatic stock decrement on checkout.', true, true, 3),
  ('discount-coupons', 'ডিসকাউন্ট কুপন ও অফার প্রাইস', 'Discount coupons and offer prices', 'কুপন কোড ও সীমিত সময়ের অফার প্রাইস চালানোর সুবিধা।', 'Promo codes and strikethrough sale pricing.', 'selling', 'tag', 500, 'Support promo coupon codes (fixed/percent) and sale price badges.', false, true, 4),

  ('cash-on-delivery', 'ক্যাশ অন ডেলিভারি', 'Cash on delivery', 'পণ্য হাতে পেয়ে টাকা পরিশোধের অপশন।', 'Allow customers to pay in cash upon delivery.', 'payment', 'banknote', 0, 'Include Cash on Delivery as a selectable payment method at checkout.', false, true, 5),
  ('manual-mfs-payment', 'বিকাশ / নগদ / রকেট ম্যানুয়াল পেমেন্ট', 'bKash / Nagad / Rocket manual payment', 'পেমেন্ট নম্বর ও ট্রানজেকশন আইডি (TrxID) সংগ্রহের সুবিধা।', 'Show seller MFS numbers and collect sender number + TrxID.', 'payment', 'smartphone', 0, 'Show manual bKash/Nagad/Rocket instructions and validate TrxID input at checkout.', true, true, 6),
  ('online-payment-gateway', 'অনলাইন পেমেন্ট গেটওয়ে (SSLCommerz / bKash)', 'Online payment gateway (SSLCommerz / bKash merchant)', 'স্বয়ংক্রিয় কার্ড ও মার্চেন্ট বিকাশ পেমেন্ট (সেলারের মার্চেন্ট অ্যাকাউন্ট লাগবে)।', 'Automated card & merchant wallet checkout (requires seller merchant account).', 'payment', 'credit-card', 1500, 'Integrate SSLCommerz / bKash tokenized merchant checkout callback routes (configurable via env).', false, true, 7),

  ('delivery-zones', 'এলাকাভিত্তিক ডেলিভারি চার্জ', 'Delivery charge by zone (inside / outside Dhaka)', 'ঢাকার ভেতরে ও বাইরে আলাদা ডেলিভারি চার্জ সেট করা।', 'Automatic delivery fee calculation for Inside vs Outside Dhaka.', 'delivery', 'truck', 0, 'At checkout, the customer picks Inside Dhaka or Outside Dhaka; add the matching delivery charge to the total; the owner edits zones and charges in their dashboard.', false, true, 8),
  ('courier-integration', 'কুরিয়ার ইন্টিগ্রেশন (Steadfast / Pathao / RedX)', 'Courier integration (Steadfast, Pathao, RedX)', 'অ্যাডমিন থেকে এক ক্লিকে কুরিয়ারে পার্সেল বুকিং ও ট্র্যাকিং।', 'Send confirmed orders to Steadfast, Pathao, or RedX from the shop dashboard.', 'delivery', 'package', 1500, 'Add courier booking adapter in the seller admin for Steadfast, Pathao, and RedX API keys.', false, true, 9),

  ('seller-order-dashboard', 'সেলার অর্ডার ম্যানেজমেন্ট ড্যাশবোর্ড', 'Order management dashboard for the seller', 'অর্ডার, পণ্য, দাম ও ডেলিভারি চার্জ পরিচালনার অ্যাডমিন প্যানেল।', 'Full admin dashboard for the shop owner to manage products and orders.', 'orders', 'layout-dashboard', 0, 'Include a protected /admin dashboard for products, categories, orders, delivery zones, and payment settings.', false, true, 10),
  ('sms-confirmation', 'এসএমএসের মাধ্যমে অর্ডার কনফার্মেশন', 'Order confirmation by SMS', 'অর্ডার করলেই ক্রেতার ফোনে স্বয়ংক্রিয় SMS যাবে।', 'Send automated Bangla/English SMS confirmation on order creation.', 'orders', 'message-square', 800, 'Add SMS gateway hook (SSLWireless / BulkSMSBD compatible) triggered on order confirmation.', false, true, 11),
  ('order-tracking-page', 'ক্রেতার জন্য অর্ডার ট্র্যাকিং পেজ', 'Customer order tracking page', 'অর্ডার কোড ও ফোন নম্বর দিয়ে ক্রেতা নিজেই স্ট্যাটাস দেখবেন।', 'Public order status lookup using order code and phone number.', 'orders', 'search', 0, 'Provide a /track page verifying order code + phone number.', false, true, 12),

  ('chat-buttons', 'হোয়াটসঅ্যাপ ও মেসেঞ্জার চ্যাট বাটন', 'WhatsApp and Messenger chat buttons', 'প্রতিটি পেজে ভাসমান WhatsApp ও Messenger বাটন।', 'Floating quick-chat buttons linked to seller WhatsApp & Messenger.', 'contact', 'message-circle', 0, 'Add floating WhatsApp and Messenger action buttons across public pages.', false, true, 13),
  ('contact-map', 'কন্টাক্ট ফর্ম ও গুগল ম্যাপ', 'Contact form and Google Map', 'ক্রেতাদের মেসেজ পাঠানোর ফর্ম ও দোকানের লোকেশন ম্যাপ।', 'Contact inquiry form plus embedded Google Map location.', 'contact', 'map-pin', 0, 'Include a /contact page with validated inquiry form and Google Map embed slot.', false, true, 14),

  ('facebook-pixel-capi', 'ফেসবুক পিক্সেল ও কনভার্সন এপিআই', 'Facebook Pixel and Conversions API', 'অ্যাড পারফরম্যান্স মাপার জন্য Pixel ও সার্ভার-সাইড CAPI।', 'Meta Pixel + deduplicated server Conversions API tracking.', 'marketing', 'activity', 800, 'Wire Meta Pixel and Conversions API events (ViewContent, AddToCart, InitiateCheckout, Purchase) with event_id deduplication.', true, true, 15),
  ('seo-setup', 'বেসিক এসইও সেটআপ', 'SEO setup (titles, sitemap, Google Search Console)', 'গুগলে র‍্যাংক করার জন্য মেটা টাইটেল, সাইটম্যাপ ও স্কিমা।', 'Per-page SEO metadata, sitemap.xml, robots.txt, and JSON-LD.', 'marketing', 'globe', 0, 'Generate dynamic metadata, Open Graph tags, sitemap.xml, robots.txt, and Product/Store JSON-LD.', false, true, 16),
  ('product-reviews', 'পণ্যে ক্রেতার রিভিউ ও রেটিং', 'Customer reviews on products', 'ক্রেতাদের ছবি ও রিভিউ পণ্যের পেজে দেখানো।', 'Verified buyer ratings and reviews on product detail pages.', 'marketing', 'star', 500, 'Add moderated customer review submission and star ratings on product pages.', false, true, 17),
  ('blog-module', 'ব্লগ ও টিপস সেকশন', 'Blog', 'পণ্যের ব্যবহার ও গাইড নিয়ে আর্টিকেল প্রকাশের সুবিধা।', 'Simple blog section for guides, lookbooks, and SEO articles.', 'marketing', 'file-text', 700, 'Add /blog listing and /blog/[slug] article pages manageable from admin.', false, true, 18),

  ('bilingual-switch', 'বাংলা + ইংরেজি ভাষা সুইচ', 'Bangla + English language switch', 'ক্রেতারা এক ক্লিকে বাংলা ও ইংরেজি ভাষায় সাইট দেখতে পারবেন।', 'Full bilingual Bangla & English UI switch remembered across visits.', 'extras', 'languages', 600, 'Build full Bangla/English translation dictionaries with header toggle.', false, true, 19),
  ('logo-design', 'লোগো ডিজাইন সার্ভিস', 'Logo design', 'আপনার দোকানের জন্য নতুন প্রফেশনাল লোগো তৈরি।', 'Custom logo mark and wordmark designed for your store.', 'extras', 'sparkles', 500, 'Note in owner checklist that Forma will design a matching logo before launch; use a clean SVG placeholder wordmark meanwhile.', false, true, 20),
  ('domain-hosting', 'ডোমেইন (.com/.com.bd) ও ১ বছরের হোস্টিং', 'Domain registration (.com / .com.bd) and 1-year hosting', 'নিজস্ব ডোমেইন রেজিস্ট্রেশন ও ১ বছরের ফাস্ট হোস্টিং সেটআপ।', 'Custom domain registration and 1-year managed hosting setup.', 'extras', 'server', 2000, 'Configure canonical URLs and production deployment settings for the custom domain.', true, true, 21),
  ('product-upload-service', 'পণ্য আপলোড সার্ভিস (৩০টি পর্যন্ত)', 'Product upload service (up to 30 products)', 'আপনার পাঠানো ছবি ও দাম আমরাই সাইটে আপলোড করে দেব।', 'Forma uploads and formats up to 30 initial products for you.', 'extras', 'upload', 600, 'Seed initial product catalog cleanly from the customer-provided sample products.', false, true, 22)
on conflict (slug) do update set
  name_bn = excluded.name_bn,
  name_en = excluded.name_en,
  description_bn = excluded.description_bn,
  description_en = excluded.description_en,
  group_key = excluded.group_key,
  icon = excluded.icon,
  addon_price = excluded.addon_price,
  prompt_snippet = excluded.prompt_snippet,
  is_popular = excluded.is_popular,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- 4. Packages
insert into public.packages (
  slug, name_bn, name_en, description_bn, description_en,
  price, delivery_days, is_highlighted, is_active, sort_order
) values
  (
    'starter',
    'স্টার্টার প্যাকেজ',
    'Starter',
    'নতুন অনলাইন ব্যবসার দ্রুত শুরু করার জন্য সব মৌলিক সুবিধা।',
    'Everything a new online seller needs to launch fast and take direct orders.',
    2999, 4, false, true, 1
  ),
  (
    'business',
    'বিজনেস প্যাকেজ',
    'Business',
    'নিয়মিত ফেসবুক অ্যাড ও গ্রোথের জন্য সবচেয়ে জনপ্রিয় প্যাকেজ।',
    'Our most popular package for growing sellers running Facebook ads.',
    4999, 5, true, true, 2
  ),
  (
    'pro',
    'প্রো প্যাকেজ',
    'Pro',
    'ডোমেইন, হোস্টিং, কুরিয়ার ও প্রোডাক্ট আপলোডসহ সম্পূর্ণ সলিউশন।',
    'Complete turnkey launch with domain, hosting, courier sync, and product setup.',
    8499, 7, false, true, 3
  )
on conflict (slug) do update set
  name_bn = excluded.name_bn,
  name_en = excluded.name_en,
  description_bn = excluded.description_bn,
  description_en = excluded.description_en,
  price = excluded.price,
  delivery_days = excluded.delivery_days,
  is_highlighted = excluded.is_highlighted,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- Map core included features to Starter, Business, and Pro
insert into public.package_features (package_id, feature_id)
select p.id, f.id
from public.packages p
join public.features f on f.slug in (
  'product-catalogue', 'cart-checkout', 'cash-on-delivery', 'manual-mfs-payment',
  'delivery-zones', 'seller-order-dashboard', 'order-tracking-page',
  'chat-buttons', 'contact-map', 'seo-setup'
)
where p.slug in ('starter', 'business', 'pro')
on conflict (package_id, feature_id) do nothing;

-- Business package adds variants, coupons, pixel/CAPI, reviews, bilingual
insert into public.package_features (package_id, feature_id)
select p.id, f.id
from public.packages p
join public.features f on f.slug in (
  'product-variants', 'discount-coupons', 'facebook-pixel-capi', 'product-reviews', 'bilingual-switch'
)
where p.slug in ('business', 'pro')
on conflict (package_id, feature_id) do nothing;

-- Pro package adds courier, SMS, blog, domain/hosting, product upload
insert into public.package_features (package_id, feature_id)
select p.id, f.id
from public.packages p
join public.features f on f.slug in (
  'courier-integration', 'sms-confirmation', 'blog-module', 'domain-hosting', 'product-upload-service'
)
where p.slug = 'pro'
on conflict (package_id, feature_id) do nothing;

-- 5. Payment Methods (editable in Admin Settings)
insert into public.payment_methods (
  slug, name, logo_url, account_number, account_type,
  instructions_bn, instructions_en, require_trxid, require_screenshot, is_active, sort_order
) values
  (
    'bkash', 'bKash', null, '01700-000000', 'Personal',
    'বিকাশ অ্যাপ থেকে "Send Money" সিলেক্ট করে উপরের নম্বরে অগ্রিম টাকা পাঠান, এরপর আপনার নম্বর ও TrxID দিন।',
    'Open bKash app -> Send Money to the number above, then enter your sender number and TrxID.',
    true, false, true, 1
  ),
  (
    'nagad', 'Nagad', null, '01700-000000', 'Personal',
    'নগদ অ্যাপ থেকে "Send Money" করে নিচের ফর্মে আপনার নগদ নম্বর ও TrxID লিখুন।',
    'Send Money via Nagad app to the number above, then submit your sender number and TrxID.',
    true, false, true, 2
  ),
  (
    'rocket', 'Rocket', null, '01700-000000-0', 'Personal',
    'রকেট থেকে Send Money করে TrxID ও আপনার নম্বর দিন।',
    'Send Money via Rocket and submit your sender number and TrxID.',
    true, false, true, 3
  )
on conflict (slug) do update set
  name = excluded.name,
  account_number = excluded.account_number,
  account_type = excluded.account_type,
  instructions_bn = excluded.instructions_bn,
  instructions_en = excluded.instructions_en,
  require_trxid = excluded.require_trxid,
  require_screenshot = excluded.require_screenshot,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- 6. FAQs (idempotent by question_en)
insert into public.faqs (question_bn, question_en, answer_bn, answer_en, sort_order, is_active)
select q_bn, q_en, a_bn, a_en, s, true
from (
  values
    (
      'ওয়েবসাইট তৈরি করতে কি আমার টেকনিক্যাল জ্ঞান লাগবে?',
      'Do I need any technical knowledge?',
      'একদমই না। আপনি শুধু আপনার পছন্দের টেমপ্লেট, দোকানের নাম ও রঙ বেছে অর্ডার করবেন — বাকি সম্পূর্ণ টেকনিক্যাল কাজ ও সেটআপ আমরাই করে দেব।',
      'Not at all. You just pick a template, customize your shop name and colors, and place an order — our team handles all technical setup.',
      1
    ),
    (
      'ওয়েবসাইট পেতে কত দিন সময় লাগে?',
      'How long does delivery take?',
      'প্যাকেজ ও ফিচার অনুযায়ী সাধারণত ৩ থেকে ৭ কর্মদিবসের মধ্যে আপনার লাইভ ওয়েবসাইট বুঝিয়ে দেওয়া হয়।',
      'Depending on your package and add-ons, your website is typically delivered within 3 to 7 business days.',
      2
    ),
    (
      'পেমেন্ট কীভাবে করতে হবে?',
      'How does payment work?',
      'অর্ডার নিশ্চিত করতে বিকাশ, নগদ বা রকেটের মাধ্যমে নির্ধারিত অগ্রিম অংশ পরিশোধ করতে হয়; বাকি টাকা ওয়েবসাইট বুঝে নেওয়ার পর দেবেন।',
      'You pay the advance percentage via bKash, Nagad, or Rocket when ordering, and pay the remaining balance upon delivery.',
      3
    ),
    (
      'পরে কি আমি নিজে পণ্য ও অর্ডার পরিচালনা করতে পারব?',
      'Can I manage products and orders myself afterward?',
      'হ্যাঁ! প্রতিটি ওয়েবসাইটের সাথে একটি সহজ বাংলা-বান্ধব অ্যাডমিন ড্যাশবোর্ড থাকবে যেখান থেকে মোবাইল দিয়েই পণ্য যোগ, দাম বদল ও অর্ডার দেখতে পারবেন।',
      'Yes. Every website includes an easy mobile-friendly admin dashboard where you can add products, update prices, and manage orders.',
      4
    ),
    (
      'আমার নিজস্ব ডোমেইন (.com বা .com.bd) না থাকলে কী হবে?',
      'What if I do not own a domain yet?',
      'অর্ডার করার সময় "আমার ডোমেইন লাগবে" অপশন বেছে ২–৩টি পছন্দের নাম দিন। আমরা ডোমেইন ও হোস্টিং সেটআপে সাহায্য করব।',
      'Select "I need a domain" during checkout and share 2–3 preferred names. We will help register and connect it.',
      5
    )
) as v(q_bn, q_en, a_bn, a_en, s)
where not exists (
  select 1 from public.faqs f where f.question_en = v.q_en
);

-- 7. Editable Info & Legal Pages
insert into public.pages (slug, title_bn, title_en, body_bn, body_en, is_active) values
  (
    'about',
    'আমাদের সম্পর্কে',
    'About Forma',
    'Forma বাংলাদেশের ছোট ও মাঝারি অনলাইন উদ্যোক্তাদের জন্য তৈরি একটি ওয়েবসাইট বিল্ডিং সার্ভিস। ফেসবুক পেজ ও ইনবক্সের পাশাপাশি আপনার নিজের ব্র্যান্ডেড ওয়েবসাইট থাকলে ক্রেতার আস্থা বাড়ে এবং অর্ডার নেওয়া সহজ হয়।',
    'Forma helps Bangladeshi online sellers move from manual inbox ordering to their own fast, mobile-first e-commerce website. Design yours, and our team builds and hands it over ready to sell.',
    true
  ),
  (
    'contact',
    'যোগাযোগ করুন',
    'Contact Us',
    'যেকোনো প্রশ্ন, কাস্টম ফিচার বা প্যাকেজ পরামর্শের জন্য আমাদের হোয়াটসঅ্যাপ, মেসেঞ্জার বা ইমেইলে যোগাযোগ করুন।',
    'Reach out via WhatsApp, Messenger, or email for any questions about templates, pricing, or custom store requirements.',
    true
  ),
  (
    'terms',
    'শর্তাবলি',
    'Terms & Conditions',
    'অর্ডার কনফার্ম করার পর নির্ধারিত অগ্রিম পেমেন্ট যাচাই সাপেক্ষে কাজ শুরু হয়। ডেলিভারির আগে আপনাকে ডেমো রিভিউয়ের সুযোগ দেওয়া হবে এবং নির্ধারিত রিভিশন শেষে ফাইনাল হ্যান্ডওভার সম্পন্ন হবে।',
    'Work begins once your advance payment is verified. You will review the staging website before final handover and balance settlement.',
    true
  ),
  (
    'privacy',
    'গোপনীয়তা নীতি',
    'Privacy Policy',
    'আপনার দোকানের তথ্য, লোগো, পণ্যের ছবি ও যোগাযোগের নম্বর শুধুমাত্র আপনার ওয়েবসাইট তৈরি এবং অর্ডার আপডেট দেওয়ার কাজে ব্যবহৃত হয়। কোনো তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা শেয়ার করা হয় না।',
    'Your business details, uploaded assets, and contact information are used strictly to build your website and communicate order updates. We never sell customer data.',
    true
  ),
  (
    'refund',
    'রিফান্ড নীতি',
    'Refund Policy',
    'কাজ শুরু হওয়ার আগে অর্ডার বাতিল করলে পূর্ণ অগ্রিম ফেরত দেওয়া হয়। ডিজাইন ও ডেভেলপমেন্ট শুরু হয়ে গেলে কাজের অগ্রগতি অনুযায়ী সমন্বয় করা হয়।',
    'Orders cancelled before build kickoff are eligible for a full advance refund. Once development starts, refunds are evaluated based on completed work.',
    true
  )
on conflict (slug) do update set
  title_bn = excluded.title_bn,
  title_en = excluded.title_en,
  body_bn = excluded.body_bn,
  body_en = excluded.body_en,
  is_active = excluded.is_active;
