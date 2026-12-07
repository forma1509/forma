-- Forma V2 seed data (idempotent)
-- Seeds default settings, 14 templates across 14 business types, 36 features,
-- 3 quota packages (Basic 3999/4999, Pro 6000, Ultra 10000), starter coupons,
-- branded bKash/Nagad/Rocket payment methods, FAQs, and info/legal pages.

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
  ('font_preset', '"agency"'::jsonb, true, 'Typography preset (Manrope default)'),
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
  ('payment_sms_webhook_secret', '"forma-sms-verify-2026"'::jsonb, false, 'Webhook secret header for automated bKash/Nagad SMS forwarding'),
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

-- 2. Expanded Website Templates (14 categories / business types)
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
    '/templates/fashion-kurti.jpg',
    '{"primaryColor":"#121829","accentColor":"#E8590C","fontPair":"modern-bangla","heroTitle":"ঈদ ও প্রতিদিনের স্টাইলিশ কালেকশন","heroSubtitle":"হাতে বাছাই করা কাপড়, সারা দেশে দ্রুত হোম ডেলিভারি।","homeSections":["hero","categories","featured","offers","reviews","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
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
    '/templates/cosmetics-serum.jpg',
    '{"primaryColor":"#064E3B","accentColor":"#0D9488","fontPair":"classic-bangla","heroTitle":"অথেনটিক স্কিনকেয়ার, সরাসরি আপনার হাতে","heroSubtitle":"১০০% অরিজিনাল প্রোডাক্ট ও সহজ রিটার্ন সুবিধা।","homeSections":["hero","categories","featured","reviews","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Feature botanical stone surfaces, skin-type badges, and prominent authenticity trust blocks.',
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
    '/templates/food-cake.jpg',
    '{"primaryColor":"#78350F","accentColor":"#E8590C","fontPair":"warm-bangla","heroTitle":"ঘরের স্বাদে তাজা কেক ও খাবার","heroSubtitle":"অর্ডার করলেই ফ্রেশ তৈরি করে পৌঁছে দেওয়া হয়।","homeSections":["hero","featured","categories","offers","reviews","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Highlight freshness notes, pre-order timing, weight/serving options, and warm appetizing typography.',
    true, true, false, 3
  ),
  (
    'gadgets-electronics',
    'গ্যাজেট ও টেক শপ',
    'Gadgets & Electronics',
    'স্মার্টওয়াচ, ইয়ারবাড, মোবাইল অ্যাক্সেসরিজের জন্য আধুনিক টেক স্টোর।',
    'Sharp specification-first dark storefront for earbuds, smartwatches, and mobile accessories.',
    'gadgets',
    array['tech', 'bold', 'spec-ready'],
    '/templates/gadgets-electronics.svg',
    '{"primaryColor":"#0F172A","accentColor":"#E8590C","fontPair":"tech-clean","heroTitle":"স্মার্ট গ্যাজেট ও অফিশিয়াল ওয়ারেন্টি","heroSubtitle":"সেরা দামে আসল অ্যাক্সেসরিজ ও ক্যাশ অন ডেলিভারি।","homeSections":["hero","categories","featured","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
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
    '/templates/jewelry-set.jpg',
    '{"primaryColor":"#1C1917","accentColor":"#D97706","fontPair":"editorial-serif","heroTitle":"হাতে গড়া গহনার অনন্য সংগ্রহ","heroSubtitle":"প্রতিটি অনুষ্ঠানের জন্য যত্নে তৈরি ডিজাইন।","homeSections":["hero","featured","categories","about","reviews","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Prioritize dark velvet luxury gallery tiles, gold hairline borders, gift-note support, and close-up imagery.',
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
    '/templates/kids-toys.jpg',
    '{"primaryColor":"#0369A1","accentColor":"#E8590C","fontPair":"friendly-round","heroTitle":"সোনামণিদের জন্য নিরাপদ ও আরামদায়ক পণ্য","heroSubtitle":"বয়স অনুযায়ী ক্যাটাগরি ও সহজ সাইজ গাইড।","homeSections":["hero","categories","featured","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Organize products by age group badges, use cheerful rounded cards, and keep navigation clear for parents.',
    true, false, false, 6
  ),
  (
    'grocery-daily',
    'গ্রোসারি ও অর্গানিক ফুড',
    'Grocery & Organic Food',
    'মধু, ঘি, মসলা, চাল ও নিত্যপণ্যের দ্রুত অর্ডার করার স্টোর।',
    'Fast-add catalog store for organic honey, ghee, spices, and everyday groceries.',
    'grocery',
    array['fast-add', 'catalog', 'practical'],
    '/templates/grocery-honey.jpg',
    '{"primaryColor":"#14532D","accentColor":"#E8590C","fontPair":"modern-bangla","heroTitle":"খাঁটি ঘি, মধু ও নিত্যপ্রয়োজনীয় পণ্য","heroSubtitle":"এক ক্লিকে কার্টে যোগ করুন, ঘরে বসে ডেলিভারি পান।","homeSections":["hero","categories","featured","offers","faq","about"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Optimize for quick-add buttons directly on product cards, weight selector chips, and dense mobile grid.',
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
    '/templates/food-cake.jpg',
    '{"primaryColor":"#3B0764","accentColor":"#DB2777","fontPair":"warm-bangla","heroTitle":"প্রিয়জনের জন্য কাস্টম গিফট ও ক্রাফট","heroSubtitle":"আপনার বার্তাসহ সুন্দর প্যাকিংয়ে ডেলিভারি।","homeSections":["hero","featured","categories","about","reviews","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Include gift-message field on product/checkout, artisan story block, and curated occasion categories.',
    true, false, true, 8
  ),
  (
    'footwear-bags',
    'জুতা ও লেদার ব্যাগ',
    'Footwear & Leather Bags',
    'স্নিকার, লোফার, স্যান্ডেল ও লেদার ব্যাগের জন্য বোল্ড স্টোর।',
    'Bold urban storefront built for sneakers, leather shoes, and everyday bags.',
    'footwear',
    array['bold', 'urban', 'sizes'],
    '/templates/fashion-kurti.jpg',
    '{"primaryColor":"#18181B","accentColor":"#E8590C","fontPair":"tech-clean","heroTitle":"প্রিমিয়াম লেদার সু ও স্টাইলিশ ব্যাগ","heroSubtitle":"সাইজ চার্ট, দ্রুত এক্সচেঞ্জ ও সারা দেশে ক্যাশ অন ডেলিভারি।","homeSections":["hero","categories","featured","offers","reviews","about"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Highlight EU/BD shoe size selector chips, exchange guarantee badge, and bold product cards.',
    true, true, true, 9
  ),
  (
    'home-decor',
    'হোম ডেকোর ও ফার্নিচার',
    'Home Decor & Furniture',
    'ঘরের সাজসজ্জা, পর্দা, বেডশিট ও আধুনিক ফার্নিচারের শোরুম।',
    'Architectural showroom for bedsheets, curtains, lighting, and modern home decor.',
    'homedecor',
    array['editorial', 'clean', 'showroom'],
    '/templates/kids-toys.jpg',
    '{"primaryColor":"#1E293B","accentColor":"#D97706","fontPair":"editorial-serif","heroTitle":"আপনার ঘরের জন্য আধুনিক ডেকোর ও ফার্নিচার","heroSubtitle":"কাস্টম সাইজ অর্ডার ও ঢাকার ভেতরে ইনস্টলেশন সুবিধা।","homeSections":["hero","featured","categories","about","reviews","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Feature room-by-room category filters, dimension specs, and spacious visual gallery tiles.',
    true, false, true, 10
  ),
  (
    'watches-eyewear',
    'ঘড়ি, চশমা ও লাইফস্টাইল',
    'Watches & Eyewear',
    'হাতঘড়ি, সানগ্লাস ও পুরুষ-নারীর অ্যাক্সেসরিজের প্রিমিয়াম স্টোর।',
    'Sleek luxury grid for wristwatches, sunglasses, and personal lifestyle gear.',
    'watches',
    array['luxury', 'dark', 'minimal'],
    '/templates/jewelry-set.jpg',
    '{"primaryColor":"#0F172A","accentColor":"#0D9488","fontPair":"tech-clean","heroTitle":"আসল হাতঘড়ি ও প্রিমিয়াম সানগ্লাস কালেকশন","heroSubtitle":"বক্স, ওয়ারেন্টি কার্ড ও গিফট র‍্যাপিংসহ ডেলিভারি।","homeSections":["hero","featured","categories","offers","reviews","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Use high-contrast dial close-up styling, strap filter chips, and warranty trust strip.',
    true, false, true, 11
  ),
  (
    'books-stationery',
    'বই, কোর্স ও স্টেশনারি',
    'Books & Stationery',
    'ইসলামিক বই, উপন্যাস, জার্নাল ও অফিস স্টেশনারির দ্রুত অর্ডার শপ।',
    'Reader-friendly catalog for books, notebooks, planners, and stationery sets.',
    'books',
    array['organized', 'catalog', 'search'],
    '/templates/grocery-honey.jpg',
    '{"primaryColor":"#121829","accentColor":"#2563EB","fontPair":"classic-bangla","heroTitle":"সেরা বই, প্ল্যানার ও স্টেশনারি কালেকশন","heroSubtitle":"লেখক ও বিষয় অনুযায়ী সহজে খুঁজুন এবং এক ক্লিকে অর্ডার করুন।","homeSections":["hero","categories","featured","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Support author/publisher metadata pills, look-inside preview modal, and book combo bundles.',
    true, false, true, 12
  ),
  (
    'pharmacy-wellness',
    'ফার্মেসি, হেলথ ও ওয়েলনেস',
    'Pharmacy & Wellness',
    'সাপ্লিমেন্ট, মেডিকেল ডিভাইস ও ওয়েলনেস পণ্যের নির্ভরযোগ্য অনলাইন ফার্মেসি।',
    'High-trust pharmacy & wellness storefront with prescription upload and quick reorder.',
    'pharmacy',
    array['trusted', 'clean', 'catalog'],
    '/templates/cosmetics-serum.jpg',
    '{"primaryColor":"#064E3B","accentColor":"#10B981","fontPair":"modern-bangla","heroTitle":"বিশ্বস্ত হেলথকেয়ার ও ওয়েলনেস প্রোডাক্ট","heroSubtitle":"প্রেসক্রিপশন আপলোড ও জরুরি হোম ডেলিভারি সুবিধা।","homeSections":["hero","categories","featured","offers","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Include prescription upload slot, dosage/pack-size tags, and verified pharmacy trust badges.',
    true, false, true, 13
  ),
  (
    'custom-business',
    'কাস্টম / যেকোনো ব্যবসা',
    'Custom & Multi-Purpose Store',
    'পোষা প্রাণী, অটো পার্টস, ডিজিটাল প্রোডাক্ট বা যেকোনো নিজস্ব ব্যবসার নমনীয় স্টোর।',
    'Ultra-flexible store architecture adaptable to pet supplies, digital goods, services, or any niche.',
    'custom',
    array['flexible', 'modern', 'custom'],
    '/templates/fashion-kurti.jpg',
    '{"primaryColor":"#121829","accentColor":"#E8590C","fontPair":"modern-bangla","heroTitle":"আপনার ব্র্যান্ডের নিজস্ব ডিজিটাল স্টোর","heroSubtitle":"আপনার ব্যবসার ধরন অনুযায়ী সম্পূর্ণ কাস্টম সেকশন ও চেকআউট।","homeSections":["hero","categories","featured","offers","reviews","about","faq"]}'::jsonb,
    array['home','shop','category','product','cart','checkout','success','track','about','contact','policies'],
    3999,
    'Adapt flexibly to user-defined categories, digital or physical delivery options, and custom sections.',
    true, true, true, 14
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

-- 3. Features (36 rich e-commerce features across all groups; any package can pick up to quota)
insert into public.features (
  slug, name_bn, name_en, description_bn, description_en,
  group_key, icon, addon_price, prompt_snippet, is_popular, is_active, sort_order
) values
  ('product-catalogue', 'ক্যাটাগরি ও সার্চসহ পণ্য ক্যাটালগ', 'Product catalogue with categories and search', 'ক্রেতারা সহজে ক্যাটাগরি ও সার্চ দিয়ে পণ্য খুঁজে পাবেন।', 'Customers browse products by category and instant search.', 'selling', 'grid', 300, 'Build a searchable product catalog with category filtering and sorting.', false, true, 1),
  ('cart-checkout', 'কার্ট ও সিঙ্গেল-পেজ চেকআউট', 'Cart and single-page checkout', 'একাধিক পণ্য কার্টে যোগ করে ১ মিনিটে অর্ডার করার সুবিধা।', 'Persistent shopping cart and mobile-friendly single-page checkout.', 'selling', 'shopping-bag', 300, 'Implement persistent cart state and single-page checkout.', false, true, 2),
  ('product-variants', 'সাইজ, রঙ ও স্টক কাউন্ট', 'Product variants and stock count', 'প্রতিটি পণ্যের সাইজ, রঙ ও স্টক সংখ্যা দেখানো ও নিয়ন্ত্রণ করা।', 'Support size/color options with per-variant stock tracking.', 'selling', 'layers', 400, 'Add product variants (size, color) and automatic stock decrement on checkout.', true, true, 3),
  ('discount-coupons', 'ডিসকাউন্ট কুপন ও অফার প্রাইস', 'Discount coupons and offer prices', 'কুপন কোড ও সীমিত সময়ের অফার প্রাইস চালানোর সুবিধা।', 'Promo codes and strikethrough sale pricing.', 'selling', 'tag', 400, 'Support promo coupon codes (fixed/percent) and sale price badges.', false, true, 4),
  ('flash-sale-timer', 'ফ্ল্যাশ সেল কাউন্টডাউন টাইমার', 'Flash sale countdown timer', 'হোম পেজে লাইভ অফারের কাউন্টডাউন ব্যানার।', 'Urgency countdown bar for limited-time offers and Eid campaigns.', 'selling', 'clock', 350, 'Add configurable flash-sale countdown banner managed from admin.', true, true, 5),
  ('wishlist-save', 'উইশলিস্ট / পছন্দের তালিকা', 'Customer wishlist and saved items', 'ক্রেতারা পছন্দের পণ্য সেভ করে পরে কিনতে পারবেন।', 'Allow shoppers to save favorite items for later.', 'selling', 'heart', 300, 'Add local/account-synced product wishlist toggle.', false, true, 6),
  ('combo-bundles', 'কম্বো প্যাক ও বান্ডেল অফার', 'Combo packs and bundle pricing', 'একাধিক পণ্য একসাথে বান্ডেল ডিসকাউন্টে বিক্রি।', 'Sell curated product combos at special bundle prices.', 'selling', 'package', 450, 'Support multi-product bundle items with bundle discount pricing.', false, true, 7),
  ('related-upsell', 'সম্পর্কিত পণ্য ও আপসেল সাজেশন', 'Related products and cart upsells', 'চেকআউটের আগে বাড়তি পণ্য সাজেশন দেখানো।', 'Increase average order value with related items in product and cart view.', 'selling', 'sparkles', 300, 'Show related products grid and one-click cart upsell recommendations.', false, true, 8),
  ('quick-view-modal', 'কুইক ভিউ ও ১-ক্লিক অর্ডার বাটন', 'Quick view & 1-click instant order', 'পেজ রিলোড ছাড়াই পপআপে ছবি দেখে সরাসরি অর্ডার।', 'Modal product preview with direct Order Now shortcut.', 'selling', 'zap', 350, 'Add quick-view modal directly from product grid cards.', false, true, 9),
  ('wholesale-tiered', 'হোলসেল / পরিমাণভিত্তিক দাম', 'Wholesale & quantity tier pricing', 'বেশি পরিমাণ কিনলে অটোমেটিক পাইকারি রেট।', 'Volume pricing tiers for wholesale and bulk buyers.', 'selling', 'layers', 500, 'Configure quantity-based price breaks per product.', false, true, 10),

  ('cash-on-delivery', 'ক্যাশ অন ডেলিভারি', 'Cash on delivery', 'পণ্য হাতে পেয়ে টাকা পরিশোধের অপশন।', 'Allow customers to pay in cash upon delivery.', 'payment', 'banknote', 250, 'Include Cash on Delivery as a selectable payment method at checkout.', false, true, 11),
  ('manual-mfs-payment', 'বিকাশ / নগদ / রকেট পেমেন্ট', 'bKash / Nagad / Rocket payment flow', 'ব্র্যান্ডেড পেমেন্ট শীট, কপি বাটন ও TrxID ভেরিফিকেশন।', 'Branded bKash/Nagad checkout sheet with sender number + TrxID capture.', 'payment', 'smartphone', 300, 'Show branded bKash/Nagad/Rocket payment instructions and validate TrxID input.', true, true, 12),
  ('online-payment-gateway', 'অনলাইন পেমেন্ট গেটওয়ে (SSLCommerz / bKash)', 'Online payment gateway (SSLCommerz / bKash merchant)', 'স্বয়ংক্রিয় কার্ড ও মার্চেন্ট বিকাশ পেমেন্ট।', 'Automated card & merchant wallet checkout (requires merchant credentials).', 'payment', 'credit-card', 1000, 'Integrate SSLCommerz / bKash tokenized merchant checkout callback routes.', false, true, 13),
  ('partial-advance-cod', 'আংশিক অগ্রিম + বাকি টাকা COD', 'Partial advance + Cash on Delivery', 'ডেলিভারি চার্জ বা নির্দিষ্ট % অগ্রিম নিয়ে বাকি COD।', 'Require delivery fee or % advance upfront and rest as COD.', 'payment', 'shield-check', 350, 'Split checkout total into upfront MFS advance and remaining COD balance.', true, true, 14),
  ('auto-invoice-pdf', 'অটো পিডিএফ ইনভয়েস ও রিসিট', 'Automated PDF invoice & receipt', 'অর্ডার কনফার্ম হলেই প্রিন্টেবল রিসিট ও ইনভয়েস তৈরি।', 'Generate downloadable branded invoice/receipt per order.', 'payment', 'file-text', 350, 'Provide printable customer order receipt and admin invoice PDF view.', false, true, 15),

  ('delivery-zones', 'এলাকাভিত্তিক ডেলিভারি চার্জ', 'Delivery charge by zone (inside / outside Dhaka)', 'ঢাকার ভেতরে ও বাইরে আলাদা ডেলিভারি চার্জ সেট করা।', 'Automatic delivery fee calculation for Inside vs Outside Dhaka.', 'delivery', 'truck', 250, 'Calculate Inside/Outside Dhaka shipping charges editable from admin.', false, true, 16),
  ('free-shipping-bar', 'ফ্রি ডেলিভারি প্রোগ্রেস বার', 'Free shipping threshold progress bar', 'নির্দিষ্ট টাকার বেশি কিনলে ফ্রি ডেলিভারি বার।', 'Dynamic progress banner encouraging larger cart for free shipping.', 'delivery', 'truck', 300, 'Show free-delivery progress bar in cart and auto-waive shipping above threshold.', false, true, 17),
  ('courier-integration', 'কুরিয়ার ইন্টিগ্রেশন (Steadfast / Pathao / RedX)', 'Courier integration (Steadfast, Pathao, RedX)', 'অ্যাডমিন থেকে এক ক্লিকে কুরিয়ারে পার্সেল বুকিং ও ট্র্যাকিং।', 'Send confirmed orders to Steadfast, Pathao, or RedX from shop dashboard.', 'delivery', 'package', 900, 'Add courier booking adapter in the seller admin for Steadfast, Pathao, and RedX API keys.', true, true, 18),
  ('same-day-slot', 'ডেলিভারি ডেট ও টাইম স্লট পিকার', 'Delivery date & time slot picker', 'কেক বা খাবারের অর্ডারে তারিখ ও সময় বেছে নেওয়া।', 'Let buyers select preferred delivery date and time slot.', 'delivery', 'calendar', 350, 'Add scheduled delivery date and slot selector at checkout.', false, true, 19),

  ('seller-order-dashboard', 'সেলার অর্ডার ও স্টক ড্যাশবোর্ড', 'Seller order & inventory dashboard', 'মোবাইল থেকেই পণ্য, অর্ডার, স্টক ও পেমেন্ট পরিচালনা।', 'Full admin dashboard for the shop owner to manage products and orders.', 'orders', 'layout-dashboard', 300, 'Include protected /admin dashboard for products, categories, orders, and zones.', false, true, 20),
  ('client-account-portal', 'ক্রেতা প্রোফাইল ও রি-অর্ডার ড্যাশবোর্ড', 'Customer account & order history portal', 'ক্রেতারা লগইন করে আগের অর্ডার, ঠিকানা ও রিসিট দেখতে পারবেন।', 'Logged-in shopper portal with saved address, past orders, and 1-click reorder.', 'orders', 'user', 450, 'Enable customer sign-in with saved profile and past order dashboard.', true, true, 21),
  ('sms-confirmation', 'এসএমএসের মাধ্যমে অর্ডার কনফার্মেশন', 'Order confirmation by SMS', 'অর্ডার করলেই ক্রেতার ফোনে স্বয়ংক্রিয় SMS যাবে।', 'Send automated Bangla/English SMS confirmation on order creation.', 'orders', 'message-square', 600, 'Add SMS gateway hook triggered on order confirmation and status update.', false, true, 22),
  ('order-tracking-page', 'ক্রেতার জন্য অর্ডার ট্র্যাকিং পেজ', 'Customer order tracking page', 'অর্ডার কোড ও ফোন নম্বর দিয়ে ক্রেতা নিজেই স্ট্যাটাস দেখবেন।', 'Public order status lookup using order code and phone number.', 'orders', 'search', 250, 'Provide a /track page verifying order code + phone number.', false, true, 23),
  ('return-exchange-request', 'রিটার্ন ও সাইজ এক্সচেঞ্জ রিকোয়েস্ট', 'Return & exchange request portal', 'ক্রেতারা ওয়েবসাইট থেকেই সাইজ বদল বা রিটার্ন রিকোয়েস্ট পাঠাতে পারবেন।', 'Self-service return/exchange submission tracked in seller admin.', 'orders', 'refresh-cw', 400, 'Add order return/exchange request form linked to admin review queue.', false, true, 24),
  ('prescription-custom-upload', 'প্রেসক্রিপশন / কাস্টম ফাইল আপলোড', 'Prescription or custom design upload', 'মেডিসিন বা কাস্টম প্রিন্টের জন্য ছবি আপলোডের সুবিধা।', 'Allow buyers to upload prescription or artwork images at checkout.', 'orders', 'upload', 350, 'Attach file upload field to products/checkout stored in secure bucket.', false, true, 25),

  ('chat-buttons', 'হোয়াটসঅ্যাপ ও মেসেঞ্জার চ্যাট বাটন', 'WhatsApp and Messenger chat buttons', 'প্রতিটি পেজে ভাসমান WhatsApp ও Messenger বাটন।', 'Floating quick-chat buttons linked to seller WhatsApp & Messenger.', 'contact', 'message-circle', 250, 'Add floating WhatsApp and Messenger action buttons across public pages.', false, true, 26),
  ('contact-map', 'কন্টাক্ট ফর্ম ও গুগল ম্যাপ', 'Contact form and Google Map', 'ক্রেতাদের মেসেজ পাঠানোর ফর্ম ও দোকানের লোকেশন ম্যাপ।', 'Contact inquiry form plus embedded Google Map location.', 'contact', 'map-pin', 250, 'Include a /contact page with validated inquiry form and Google Map embed slot.', false, true, 27),
  ('faq-accordion', 'ডায়নামিক প্রশ্নোত্তর (FAQ) সেকশন', 'Interactive FAQ & policy section', 'ডেলিভারি, রিটার্ন ও সাইজ নিয়ে ক্রেতাদের সাধারণ প্রশ্নের উত্তর।', 'Collapsible FAQ blocks managed from admin.', 'contact', 'help-circle', 200, 'Render expandable FAQ accordion managed in admin.', false, true, 28),

  ('facebook-pixel-capi', 'ফেসবুক পিক্সেল ও কনভার্সন এপিআই', 'Facebook Pixel and Conversions API', 'অ্যাড পারফরম্যান্স মাপার জন্য Pixel ও সার্ভার-সাইড CAPI।', 'Meta Pixel + deduplicated server Conversions API tracking.', 'marketing', 'activity', 600, 'Wire Meta Pixel and Conversions API events with event_id deduplication.', true, true, 29),
  ('seo-setup', 'এসইও, সাইটম্যাপ ও গুগল ইনডেক্সিং', 'SEO setup (titles, sitemap, Google Search Console)', 'গুগলে র‍্যাংক করার জন্য মেটা টাইটেল, সাইটম্যাপ ও স্কিমা।', 'Per-page SEO metadata, sitemap.xml, robots.txt, and Product JSON-LD.', 'marketing', 'globe', 300, 'Generate dynamic metadata, Open Graph tags, sitemap.xml, and JSON-LD.', false, true, 30),
  ('product-reviews', 'পণ্যে ক্রেতার ছবি ও রিভিউ রেটিং', 'Verified buyer photo reviews & ratings', 'ক্রেতাদের ছবি ও রিভিউ পণ্যের পেজে দেখানো।', 'Moderated star ratings and photo reviews on product detail pages.', 'marketing', 'star', 350, 'Add moderated customer review submission and star ratings on product pages.', false, true, 31),
  ('blog-module', 'ব্লগ, লুকবুক ও গাইড সেকশন', 'Blog, lookbook & buying guides', 'পণ্যের ব্যবহার ও গাইড নিয়ে আর্টিকেল প্রকাশের সুবিধা।', 'Editorial blog and lookbook articles manageable from admin.', 'marketing', 'file-text', 450, 'Add /blog listing and /blog/[slug] article pages manageable from admin.', false, true, 32),
  ('social-proof-popups', 'লাইভ অর্ডার নোটিফিকেশন ব্যাজ', 'Live recent order social proof badge', 'অন্য ক্রেতারা অর্ডার করলে ছোট নোটিফিকেশন দেখানো।', 'Subtle live purchase proof toast to increase shopper trust.', 'marketing', 'bell', 300, 'Show non-intrusive recent order social proof notifications.', false, true, 33),

  ('bilingual-switch', 'বাংলা + ইংরেজি ভাষা সুইচ', 'Bangla + English language switch', 'ক্রেতারা এক ক্লিকে বাংলা ও ইংরেজি ভাষায় সাইট দেখতে পারবেন।', 'Full bilingual Bangla & English UI switch remembered across visits.', 'extras', 'languages', 400, 'Build full Bangla/English translation dictionaries with header toggle.', false, true, 34),
  ('logo-design', 'প্রফেশনাল লোগো ডিজাইন সার্ভিস', 'Custom brand logo design', 'আপনার দোকানের জন্য নতুন প্রফেশনাল লোগো তৈরি।', 'Custom logo mark and wordmark designed for your store.', 'extras', 'sparkles', 500, 'Include custom SVG brand mark + wordmark design deliverables.', false, true, 35),
  ('product-upload-service', 'পণ্য আপলোড সার্ভিস (৫০টি পর্যন্ত)', 'Managed product upload (up to 50 items)', 'আপনার পাঠানো ছবি ও দাম আমরাই সাইটে আপলোড করে দেব।', 'Forma uploads, optimizes, and formats up to 50 initial products.', 'extras', 'upload', 600, 'Seed initial product catalog cleanly from customer assets.', false, true, 36)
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

-- 4. 3 Quota-Based Packages (Basic 3999/4999, Pro 6000, Ultra 10000)
insert into public.packages (
  slug, name_bn, name_en, description_bn, description_en,
  price, delivery_days, is_highlighted, is_active, sort_order,
  includes_domain, domain_addon_price, after_service_months,
  included_feature_limit, custom_feature_limit, extra_feature_price, custom_feature_price
) values
  (
    'basic',
    'বেসিক প্যাকেজ',
    'Basic',
    'যেকোনো ২০টি ফিচার বেছে নিন। ডোমেইন ছাড়া ৩,৯৯৯৳ (ডোমেইনসহ ৪,৯৯৯৳)।',
    'Pick any 20 features from catalog. ৳3,999 without domain (৳4,999 with custom domain).',
    3999, 4, false, true, 1,
    false, 1000, 0,
    20, 0, 300, 500
  ),
  (
    'pro',
    'প্রো প্যাকেজ',
    'Pro',
    'ডোমেইন + ৬ মাসের ফ্রি সাপোর্টসহ। যেকোনো ২৫টি ফিচার + ৫টি নিজস্ব কাস্টম ফিচার।',
    'Includes custom domain + 6 months after-sales service. Pick any 25 features + 5 custom features.',
    6000, 5, true, true, 2,
    true, 0, 6,
    25, 5, 250, 400
  ),
  (
    'ultra',
    'আল্ট্রা প্যাকেজ',
    'Ultra',
    'ডোমেইন + ১ বছরের সম্পূর্ণ ফ্রি সার্ভিস। যেকোনো ৩০টি ফিচার + ১০টি কাস্টম ফিচার।',
    'Includes custom domain + 1 year full after-sales service. Pick any 30 features + 10 custom features.',
    10000, 7, false, true, 3,
    true, 0, 12,
    30, 10, 200, 300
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
  sort_order = excluded.sort_order,
  includes_domain = excluded.includes_domain,
  domain_addon_price = excluded.domain_addon_price,
  after_service_months = excluded.after_service_months,
  included_feature_limit = excluded.included_feature_limit,
  custom_feature_limit = excluded.custom_feature_limit,
  extra_feature_price = excluded.extra_feature_price,
  custom_feature_price = excluded.custom_feature_price;

-- Default sample feature mappings (quota still lets users pick ANY feature up to limit)
insert into public.package_features (package_id, feature_id)
select p.id, f.id
from public.packages p
join public.features f on f.sort_order <= 20
where p.slug = 'basic'
on conflict (package_id, feature_id) do nothing;

insert into public.package_features (package_id, feature_id)
select p.id, f.id
from public.packages p
join public.features f on f.sort_order <= 25
where p.slug = 'pro'
on conflict (package_id, feature_id) do nothing;

insert into public.package_features (package_id, feature_id)
select p.id, f.id
from public.packages p
join public.features f on f.sort_order <= 30
where p.slug = 'ultra'
on conflict (package_id, feature_id) do nothing;

-- 5. Branded Payment Methods
insert into public.payment_methods (
  slug, name, logo_url, account_number, account_type, brand_color,
  instructions_bn, instructions_en, require_trxid, require_screenshot, is_active, sort_order
) values
  (
    'bkash', 'bKash', null, '01700-000000', 'Personal', '#E2136E',
    'বিকাশ অ্যাপ থেকে "Send Money" সিলেক্ট করে উপরের নম্বরে অগ্রিম টাকা পাঠান, এরপর Next বাটনে চাপ দিয়ে আপনার নম্বর ও TrxID দিন।',
    'Open bKash app -> Send Money to the number above, tap Next, and submit your sender number and TrxID.',
    true, false, true, 1
  ),
  (
    'nagad', 'Nagad', null, '01700-000000', 'Personal', '#ED1C24',
    'নগদ অ্যাপ থেকে "Send Money" করে Next বাটনে চাপ দিন এবং আপনার নগদ নম্বর ও TrxID লিখুন।',
    'Send Money via Nagad app to the number above, tap Next, and submit your sender number and TrxID.',
    true, false, true, 2
  ),
  (
    'rocket', 'Rocket', null, '01700-000000-0', 'Personal', '#8C3494',
    'রকেট থেকে Send Money করে Next বাটনে চাপ দিয়ে TrxID ও আপনার নম্বর দিন।',
    'Send Money via Rocket, tap Next, and submit your sender number and TrxID.',
    true, false, true, 3
  )
on conflict (slug) do update set
  name = excluded.name,
  account_number = excluded.account_number,
  account_type = excluded.account_type,
  brand_color = excluded.brand_color,
  instructions_bn = excluded.instructions_bn,
  instructions_en = excluded.instructions_en,
  require_trxid = excluded.require_trxid,
  require_screenshot = excluded.require_screenshot,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- 6. Starter Domain & Order Coupons
insert into public.coupons (
  code, description, discount_type, discount_value, applies_to, min_order_amount, is_active
) values
  ('DOMAIN500', '৳500 off custom domain registration', 'fixed', 500, 'domain', 0, true),
  ('FORMA10', '10% launch discount on your order', 'percent', 10, 'all', 3000, true)
on conflict (code) do update set
  description = excluded.description,
  discount_type = excluded.discount_type,
  discount_value = excluded.discount_value,
  applies_to = excluded.applies_to,
  is_active = excluded.is_active;

-- 7. FAQs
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
      'প্যাকেজের নির্ধারিত ফিচারের বেশি বা নিজস্ব ফিচার যোগ করলে কী হবে?',
      'What happens if I pick more features or add my own custom features?',
      'প্রতিটি প্যাকেজে যেকোনো ফিচার বাছাইয়ের কোটা রয়েছে (বেসিক ২০টি, প্রো ২৫+৫ কাস্টম, আল্ট্রা ৩০+১০ কাস্টম)। কোটার বেশি বাছাই করলে প্রতিটি বাড়তি ফিচারের জন্য নির্ধারিত অতিরিক্ত চার্জ যোগ হবে।',
      'Each package lets you pick any features up to its quota (Basic 20, Pro 25+5 custom, Ultra 30+10 custom). Selecting beyond your quota adds a clear per-feature charge.',
      3
    ),
    (
      'পেমেন্ট কীভাবে করতে হবে এবং রিসিট পাব কি?',
      'How does payment work and do I get a receipt?',
      'চেকআউটে বিকাশ বা নগদ সিলেক্ট করলে নম্বর ও টাকার পরিমাণ দেখাবে, এরপর আপনার নম্বর ও TrxID দিলে স্বয়ংক্রিয়ভাবে যাচাই ও অফিশিয়াল রিসিট তৈরি হয়ে যাবে।',
      'Select bKash or Nagad at checkout to copy the number & amount, enter your sender number and TrxID, and receive an instant receipt with automated SMS verification.',
      4
    ),
    (
      'বেসিক প্যাকেজে ডোমেইন ছাড়া ও ডোমেইনসহ খরচ কত?',
      'What is the Basic package price with vs without domain?',
      'বেসিক প্যাকেজ ডোমেইন ছাড়া ৩,৯৯৯৳ এবং কাস্টম ডোমেইনসহ ৪,৯৯৯৳। প্রো (৬,০০০৳) ও আল্ট্রা (১০,০০০৳) প্যাকেজে ডোমেইন ফ্রি যুক্ত থাকে।',
      'Basic is ৳3,999 without domain or ৳4,999 with domain (+৳1,000). Pro (৳6,000) and Ultra (৳10,000) include domain registration.',
      5
    )
) as v(q_bn, q_en, a_bn, a_en, s)
where not exists (
  select 1 from public.faqs f where f.question_en = v.q_en
);

-- 8. Editable Info & Legal Pages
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
