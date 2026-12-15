// Site content for Asia Big Power Sdn Bhd.
// Product, company and blog content is taken from the current www.bigpower.asia site.

window.SITE = {
  company: {
    name: 'Asia Big Power Sdn Bhd',
    founded: 2000,
    address: '7, Jalan Desa Serdang 3, Desa Serdang, 43300 Seri Kembangan, Selangor, Malaysia',
    phone: '+603-8944 1199',
    phoneHref: 'tel:+60389441199',
    email: 'enquiry@bigpower.asia',
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3448.4533166847844!2d101.716183!3d2.9996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31cdca6c8c000001%3A0x6d8b8bce03866635!2sAsia%20Big%20Power%20Sdn%20Bhd!5e0!3m2!1sen!2smy!4v1715682000000!5m2!1sen!2smy',
    vision: 'To build a strong Malaysian brand globally in the food & beverage industry.',
    mission: 'Healthier Choice and Quality Products are our top priority.',
  },

  categories: [
    {
      id: 'energy',
      name: 'Energy Drinks',
      blurb: 'Maximum kick for peak performance. Designed to keep you alert and focused.',
      tile: 'from-orange-600 via-[#7c2d12] to-[#180904]',
      tileClass: 'tile-energy',
      glow: 'rgba(250, 204, 21, 0.42)',
      liquid: '#FF7A1A',
      chip: 'bg-amber-100 text-amber-900',
    },
    {
      id: 'honey',
      name: 'Honey Drinks',
      blurb: 'Natural sweetness and soothing refreshment, packed with natural goodness.',
      tile: 'from-[#451a03] via-[#78350f] to-[#1c0a00]',
      tileClass: 'tile-honeycomb',
      glow: 'rgba(251, 191, 36, 0.36)',
      liquid: '#FBBF24',
      chip: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'isotonic',
      name: 'Isotonic & Vitamin Drinks',
      blurb: 'Rehydrate and replenish electrolytes instantly. The perfect recovery companion.',
      tile: 'from-cyan-600 via-blue-800 to-[#061433]',
      tileClass: 'tile-refresh',
      glow: 'rgba(56, 189, 248, 0.44)',
      liquid: '#38BDF8',
      chip: 'bg-cyan-100 text-cyan-800',
    },
  ],

  brands: [
    { id: 'big-power', name: 'Big Power', logo: 'images/brands/big-power.webp', blurb: 'Our flagship energy drink, formulated for maximum performance and everyday vitality.' },
    { id: 'all-wiins', name: 'All Wiins', logo: 'images/brands/all-wiins.webp', blurb: 'Advanced functional beverages crafted for modern lifestyles and active individuals.' },
    { id: 'tiger-power', name: 'Tiger Power', logo: 'images/brands/tiger-power.webp', blurb: 'A robust and intense formula engineered for those who demand peak physical performance.' },
    { id: 'big-bee', name: 'Big Bee', logo: 'images/brands/big-bee.webp', blurb: 'Natural honey-based beverages delivering a healthy and refreshing boost.' },
    { id: 'spoti-boost', name: 'Spoti Boost', logo: 'images/brands/spoti-boost.webp', blurb: 'Sports and vitamin drinks designed for rapid rehydration and sustained endurance.' },
  ],

  products: [
    {
      slug: 'big-power', brand: 'big-power', name: 'Big Power', category: 'energy', type: 'Energy Drink', volume: '300ml',
      image: 'images/products/big-power.webp',
      description: 'Our flagship energy drink formula. Engineered for ultimate endurance and explosive energy. Contains Taurine, Inositol, and Vitamin B Complex to fuel your day.',
      shortDesc: 'Our flagship energy drink formula, engineered for ultimate endurance and explosive energy.',
      halal: true, healthierChoice: false, awards: ['Superbrand 2024', "Consumer's Choice"], featured: true,
    },
    {
      slug: 'big-power-coffee', brand: 'big-power', name: 'Big Power Coffee', category: 'energy', type: 'Energy Drink', volume: '300ml',
      image: 'images/products/big-power-coffee.webp',
      description: 'A rich and aromatic coffee blend that delivers the perfect caffeine hit with a smooth finish. The best of both worlds: premium coffee taste with an energy kick.',
      shortDesc: 'A rich, aromatic coffee blend with the perfect caffeine hit and a smooth finish.',
      halal: true, healthierChoice: false, awards: ['Best New Flavor'],
    },
    {
      slug: 'big-power-tongkat-ali', brand: 'big-power', name: 'Big Power Tongkat Ali', category: 'energy', type: 'Energy Drink', volume: '250ml',
      image: 'images/products/big-power-tongkat-ali.webp',
      description: 'Infused with traditional Tongkat Ali extract. Combines modern energy formulation with natural herbal vitality for sustained power.',
      shortDesc: 'Infused with traditional Tongkat Ali extract for natural vitality and sustained energy.',
      halal: true, healthierChoice: false, awards: ['Traditional Innovation'],
    },
    {
      slug: 'all-wiins', brand: 'all-wiins', name: 'All Wiins', category: 'energy', type: 'Energy Drink', volume: '300ml',
      image: 'images/products/all-wiins.webp',
      description: 'Tailored for those who strive for victory. Provides a powerful cognitive and physical boost to help you stay sharp and focused during intense gaming or study sessions.',
      shortDesc: 'Tailored for those who strive for victory, with a powerful cognitive and physical boost.',
      halal: true, healthierChoice: false, awards: [],
    },
    {
      slug: 'tiger-power-250', brand: 'tiger-power', name: 'Tiger Power 250ml', category: 'energy', type: 'Energy Drink', volume: '250ml',
      image: 'images/products/tiger-power-250.webp',
      description: 'Unleash your inner strength with Tiger Power. A potent energy blend designed for those who demand peak physical performance in a compact can.',
      shortDesc: 'A potent energy blend for peak performance in a compact can.',
      halal: true, healthierChoice: false, awards: [],
    },
    {
      slug: 'tiger-power-325', brand: 'tiger-power', name: 'Tiger Power 325ml', category: 'energy', type: 'Energy Drink', volume: '325ml',
      image: 'images/products/tiger-power-325.webp',
      description: 'Maximum size for maximum energy. The same powerful Tiger Power formula in a larger can for extended performance and hydration.',
      shortDesc: 'The same powerful Tiger Power formula in a larger can.',
      halal: true, healthierChoice: false, awards: [], featured: true,
    },
    {
      slug: 'big-bee-honey', brand: 'big-bee', name: 'Big Bee Honey', category: 'honey', type: 'Honey Drink', volume: '325ml',
      image: 'images/products/big-bee-honey.webp',
      description: 'Experience the pure, natural sweetness of premium honey. A sparkling honey drink that refreshes and revitalizes without the crash.',
      shortDesc: 'The pure, natural sweetness of premium honey in a sparkling drink.',
      halal: true, healthierChoice: true, awards: ['Top Seller'], featured: true,
    },
    {
      slug: 'big-bee-pineapple', brand: 'big-bee', name: 'Big Bee Pineapple', category: 'honey', type: 'Honey Drink', volume: '300ml',
      image: 'images/products/big-bee-pineapple.webp',
      description: 'Sweet, tangy, and vibrantly tropical. Full of vitamins and real pineapple juice, perfectly balanced with a hint of fizz.',
      shortDesc: 'Sweet, tangy, and vibrantly tropical with a hint of fizz.',
      halal: true, healthierChoice: false, awards: [],
    },
    {
      slug: 'big-bee-aloe-vera', brand: 'big-bee', name: 'Big Bee Aloe Vera', category: 'honey', type: 'Honey Drink', volume: '300ml',
      image: 'images/products/big-bee-aloe-vera.webp',
      description: 'Soothe and hydrate with the natural goodness of Aloe Vera. Rich in minerals and featuring real aloe vera bits for texture.',
      shortDesc: 'Soothe and hydrate with the natural goodness of Aloe Vera.',
      halal: true, healthierChoice: true, awards: [],
    },
    {
      slug: 'big-bee-grass-jelly', brand: 'big-bee', name: 'Big Bee Grass Jelly', category: 'honey', type: 'Honey Drink', volume: '300ml',
      image: 'images/products/big-bee-grass-jelly.webp',
      description: 'A beloved traditional coolant featuring authentic grass jelly bits. Perfect for cooling down on a hot day.',
      shortDesc: 'A beloved traditional coolant with authentic grass jelly bits.',
      halal: true, healthierChoice: true, awards: [],
    },
    {
      slug: 'big-bee-birds-nest', brand: 'big-bee', name: "Big Bee Bird's Nest", category: 'honey', type: 'Honey Drink', volume: '300ml',
      image: 'images/products/big-bee-birds-nest.webp',
      description: 'A traditional delicacy made accessible. This nourishing blend supports wellness and beauty with every sip.',
      shortDesc: 'A traditional delicacy made accessible in a nourishing blend.',
      halal: true, healthierChoice: true, awards: ['Premium Selection'],
    },
    {
      slug: 'big-bee-honey-lemon-tea', brand: 'big-bee', name: 'Big Bee Honey Lemon Tea', category: 'honey', type: 'Honey Drink', volume: '325ml',
      image: 'images/products/big-bee-honey-lemon-tea.webp',
      description: 'The perfect balance of bold tea, authentic honey, and zesty lemon. Refreshing, soothing, and utterly delicious.',
      shortDesc: 'Bold tea, authentic honey, and zesty lemon in perfect balance.',
      halal: true, healthierChoice: true, awards: [],
    },
    {
      slug: 'spoti-isotonic', brand: 'spoti-boost', name: 'Spoti Boost Isotonic', category: 'isotonic', type: 'Isotonic Drink', volume: '325ml',
      image: 'images/products/spoti-isotonic.webp',
      description: 'Replenish lost electrolytes and stay hydrated. Scientifically formulated for rapid recovery and rehydration.',
      shortDesc: 'Replenish lost electrolytes and stay hydrated.',
      halal: true, healthierChoice: true, awards: [], featured: true,
    },
    {
      slug: 'spoti-mint-lemon', brand: 'spoti-boost', name: 'Spoti Boost Mint & Lemon', category: 'isotonic', type: 'Isotonic Drink', volume: '325ml',
      image: 'images/products/spoti-mint-lemon.webp',
      description: 'Experience a burst of cool mint combined with the sharpness of lemon. The ultimate thirst quencher after a workout.',
      shortDesc: 'A burst of cool mint with the sharpness of lemon.',
      halal: true, healthierChoice: true, awards: [],
    },
    {
      slug: 'spoti-vitamin-c-orange', brand: 'spoti-boost', name: 'Spoti Boost Vitamin C Orange', category: 'isotonic', type: 'Vitamin Drink', volume: '325ml',
      image: 'images/products/spoti-vitamin-c-orange.webp',
      description: 'A classic orange flavor packed with 1000mg of essential Vitamin C. Boost your immunity while enjoying a great taste.',
      shortDesc: 'Classic orange flavour packed with essential Vitamin C.',
      halal: true, healthierChoice: true, awards: [],
    },
    {
      slug: 'spoti-vitamin-c-lemon', brand: 'spoti-boost', name: 'Spoti Boost Vitamin C Lemon', category: 'isotonic', type: 'Vitamin Drink', volume: '325ml',
      image: 'images/products/spoti-vitamin-c-lemon.webp',
      description: 'Get your daily dose of Vitamin C with the zesty power of lemon. Refreshing, healthy, and vital.',
      shortDesc: 'Your daily dose of Vitamin C with the zesty power of lemon.',
      halal: true, healthierChoice: true, awards: [],
    },
  ],

  timeline: [
    { label: 'The Beginning (2000)', title: 'Foundation of Belief', text: 'Asia Big Power Sdn Bhd began with a simple belief: everyday beverages can energise lives and bring people together. Starting as a local manufacturer with a big vision — to create reliable, affordable, and great-tasting functional drinks for the masses.' },
    { label: 'Early Days & Focus', title: 'Understanding Needs', text: 'We focused on what people really needed: energy to work, play, and persevere. This led to the development of our core range — Energy, Isotonic, and Honey-based beverages — crafted to meet modern lifestyles while maintaining consistent quality.' },
    { label: 'Expansion', title: 'Building Trust', text: 'Growth was built through strong partnerships with distributors and communities. Asia Big Power steadily expanded across Malaysia, becoming a familiar name at events, exhibitions, and everyday retail shelves.' },
    { label: 'Today & Future', title: 'Proudly Malaysian', text: 'Driven by resilience and innovation, we remain committed to powering ambition, supporting partners, and delivering drinks that fuel everyday victories — one can at a time.' },
  ],

  awards: [
    { title: '4-Star SCORE Rating', text: 'SME Competitiveness Rating for Enhancement (2022) by SME Corp Malaysia.' },
    { title: 'Intellectual Property', text: '"All Wiins" & "BIG POWER" Malaysia Intellectual Property Awards (2018 & 2017).' },
    { title: 'Brand Recognition', text: 'Recipient of the prestigious Malaysian Brand Award (2016).' },
    { title: 'ASEAN Record', text: "Malaysia's Largest Rooftop Beverage Can Replica (Big Bee), standing 10.65m tall." },
  ],

  countries: ['Malaysia', 'Singapore', 'Philippines', 'Cambodia', 'China', 'Sri Lanka', 'Indonesia', 'Brunei', 'Vietnam', 'Myanmar', 'Nigeria', 'Dubai (UAE)'],

  domestic: [
    { value: '15+', label: 'Major retail chains' },
    { value: '11', label: 'Export markets' },
    { value: '50+', label: 'Nationwide distributors' },
  ],

  // Trade details for the Distributors & Export page.
  // Leave a value as null to show "On request" until the company confirms it.
  trade: {
    moq: null,            // e.g. '1 x 20ft container (mixed SKUs)'
    cartonDefault: null,  // e.g. '24 cans per carton'
    shelfLifeDefault: null, // e.g. '18 months'
    certificates: [
      { name: 'JAKIM Halal', detail: 'MS 1500', logo: 'images/halal-malaysia.webp', pdf: null },
      { name: 'Healthier Choice', detail: 'Ministry of Health Malaysia, on selected drinks', logo: 'images/healthier-choice-malaysia.webp', pdf: null },
      { name: 'GMP', detail: 'Good Manufacturing Practice', logo: null, pdf: null },
      { name: 'HACCP', detail: 'Food safety management', logo: null, pdf: null },
    ],
  },

  faqs: [
    { q: 'What types of beverages does Asia Big Power manufacture?', a: 'We specialise in premium canned beverages, including Tiger Power Energy, Big Power Energy, Big Bee honey drinks and Spoti Boost isotonic and vitamin drinks — all formulated for performance and refreshing taste.' },
    { q: 'Are your production facilities Halal certified?', a: 'Yes, 100%. Our factory is fully certified by JAKIM Malaysia. We adhere to the strictest Halal standards in both our sourcing of ingredients and our manufacturing processes.' },
    { q: 'Do you provide international shipping and export?', a: 'Yes. We export across Southeast Asia, the Middle East and beyond, with a logistics network capable of handling large-scale international distribution.' },
    { q: 'How can I become a distributor for Asia Big Power?', a: 'Send a partner enquiry from our Distributors & Export page with your company, market and the brands you are interested in. Our sales team in Seri Kembangan will reply with pricing and next steps.' },
  ],

  // Events & News. Newest first is automatic (sorted by date).
  // type: 'blog' | 'event' | 'exhibition'. Dates are 'YYYY-MM-DD'.
  // For events and exhibitions you can add endDate, venue and booth.
  // body: one string per paragraph. '## Heading' for a subheading,
  //   '![Caption](images/events/<slug>/photo.webp)' for a photo inside the story.
  // gallery: list of photos shown under the story, as 'path' or { src, caption }.
  //
  // Example exhibition:
  // {
  //   slug: 'sial-interfood-2026', type: 'exhibition', title: 'Meet us at SIAL Interfood Jakarta 2026',
  //   date: '2026-11-11', endDate: '2026-11-14', location: 'Jakarta, Indonesia',
  //   venue: 'JIExpo Kemayoran', booth: 'Hall B, Booth 123',
  //   image: 'images/events/sial-interfood-2026/cover.webp',
  //   excerpt: 'One line shown on the card.',
  //   body: ['First paragraph.', '## What we showed', 'Second paragraph.'],
  //   gallery: [{ src: 'images/events/sial-interfood-2026/booth.webp', caption: 'Our booth on day one' }],
  // },
  posts: [
    {
      slug: 'future-of-functional-beverages', title: 'The Future of Functional Beverages', date: '2026-01-15', type: 'blog', category: 'Innovation',
      location: 'Seri Kembangan R&D Lab', image: 'images/hero/hero-splash-big-power.webp', contain: true, featured: true,
      excerpt: 'How Asia Big Power is developing next-generation energy drinks that balance performance with natural wellness.',
      body: [
        'The beverage industry is undergoing a seismic shift. Consumers are no longer satisfied with just sugar and caffeine; they demand functional benefits that align with their health-conscious lifestyles.',
        'At Asia Big Power, we are pioneering the use of natural adaptogens and nootropics in our formulations. Our R&D team is currently testing a new line of energy drinks infused with Gingko Biloba and Ginseng, designed to enhance cognitive function alongside physical energy.',
        "We believe the future lies in 'Clean Energy' — products that provide a sustained boost without the crash. Our commitment to removing artificial preservatives and maximising natural ingredients is leading the way in this new era of functional beverages.",
        'Stay tuned for our upcoming product launches that promise to redefine what it means to be energised.',
      ],
    },
    {
      slug: 'benefits-of-honey', title: "Nature's Gold: The Benefits of Honey", date: '2026-01-10', type: 'blog', category: 'Health',
      location: 'Big Bee Wellness Spotlight', image: 'images/hero/hero-splash-big-bee.webp', contain: true,
      excerpt: 'The science behind our honey-based drinks and why natural sweetness is the better choice for daily hydration.',
      body: [
        'Honey has been revered for centuries not just as a sweetener, but as a medicine. It is packed with antioxidants, enzymes, and minerals that processed sugar simply cannot match.',
        "Our 'Big Bee' line uses pure, high-grade honey as a primary ingredient. Unlike refined sugars that cause rapid insulin spikes, honey provides a more moderate release of energy, making it ideal for sustained activity.",
        'Beyond energy, honey possesses natural antibacterial properties and can soothe the throat. We combine this liquid gold with carbonated water to create a refreshing drink that feels indulgent but contributes to your wellness.',
        "Next time you reach for a soda, consider the golden alternative that fuels your body with nature's best.",
      ],
    },
    {
      slug: 'exporting-malaysian-quality', title: 'Exporting Malaysian Quality', date: '2026-01-05', type: 'blog', category: 'Global',
      location: 'Global Trade & Export', image: 'images/export-map.webp',
      excerpt: 'From Seri Kembangan to the world: how our products are making an impact in international markets.',
      body: [
        'What started as a local dream in Seri Kembangan has now gone global. Asia Big Power products are now available from Southeast Asia to the Middle East.',
        'Our success in international markets is a testament to the universal appeal of quality. We adhere to strict international manufacturing standards, including HACCP and GMP, ensuring our products meet global expectations.',
        'We are particularly proud of our Halal certification, which has opened doors in key markets like Indonesia and the UAE. It is not just about compliance; it is about respecting the values of our diverse consumer base.',
        'As we continue to expand, we carry the Malaysian flag high, proving that world-class beverages can indeed come from our home soil.',
      ],
    },
    {
      slug: 'our-green-commitment', title: 'Our Green Commitment', date: '2025-12-20', type: 'blog', category: 'Sustainability',
      location: 'Selangor Production Plant', image: 'images/manufacturing.webp',
      excerpt: 'The steps we are taking to make our manufacturing as sustainable as our beverages are refreshing.',
      body: [
        'Sustainability is no longer an option; it is a responsibility. At Asia Big Power, we are overhauling our supply chain to minimise our environmental footprint.',
        'We have recently transitioned to 100% recyclable aluminium cans for all our carbonated drinks. Aluminium is endlessly recyclable and requires significantly less energy to recycle than to produce from raw materials.',
        'Furthermore, our manufacturing plant in Selangor has installed solar panels to offset our energy consumption. We are also implementing a water reclamation system to reduce waste.',
        'Every sip you take supports a greener future. We are committed to leaving the planet better than we found it.',
      ],
    },
    {
      slug: 'celebrating-excellence', title: 'Celebrating Excellence', date: '2025-12-15', type: 'blog', category: 'Awards',
      location: 'Kuala Lumpur, Malaysia', image: 'images/klcc-night.webp',
      excerpt: 'Recognition for our commitment to quality and consumer trust.',
      body: [
        'We are humbled to announce that Asia Big Power has been awarded the prestigious Malaysian Brand Award. This accolade recognises brands that demonstrate exceptional quality, innovation, and market leadership.',
        'This award belongs to our dedicated team who work tirelessly ensuring every can that leaves our factory meets our high standards. It is also a thank you to our loyal customers who have made us their beverage of choice.',
        'The SME Competitiveness Rating for Enhancement (SCORE) by SME Corp has also rated us 4-Stars, validating our robust business practices.',
        'We see these awards not as a finish line, but as motivation to push further and set new benchmarks in the industry.',
      ],
    },
    {
      slug: 'empowering-local-communities', title: 'Empowering Local Communities', date: '2025-12-01', type: 'blog', category: 'Community',
      location: 'Across Malaysia', image: 'images/hero/hero-splash-spoti-orange.webp', contain: true,
      excerpt: 'Our latest community initiatives and how we give back to the communities that support us.',
      body: [
        "Business is about people. This year, we launched our 'Powering Communities' initiative, aimed at supporting grassroots sports and youth development.",
        'We have sponsored over 50 local sporting events, providing hydration to young athletes and encouraging active lifestyles. From school badminton tournaments to local marathons, we are there cheering on the next generation.',
        'In addition, we have partnered with food banks to ensure surplus stock reaches those in need, rather than going to waste. During the recent floods, our team mobilised to distribute water and isotonic drinks to affected areas.',
        'We believe in growing together with our community. Your support empowers us to give back.',
      ],
    },
  ],

  gallery: [
    { image: 'images/manufacturing.webp', title: 'Manufacturing Excellence', text: 'Our automated production lines meet the highest standards.' },
    { image: 'images/hero-can.webp', title: 'Iconic Branding', text: 'The Big Power energy drink, fuelling millions.', contain: true },
    { image: 'images/klcc-night.webp', title: 'Proudly Malaysian', text: 'Rooted in Kuala Lumpur, Selangor.' },
    { image: 'images/export-map.webp', title: 'Export Quality', text: 'Shipping Malaysian quality across Asia, the Middle East and Africa.' },
  ],
};
