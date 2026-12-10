const PRODUCTS = [
  // ===== Katalog SHOP (sesuai shop.html) =====
  {
    id: 'satin-midi-skirt',
    collection: 'women',
    name: 'Satin Midi Skirt',
    tagline: 'The Cream Contrast',
    oldPrice: null,
    price: 95000,
    rating: 5,
    reviews: '329',
    category: 'Clothes',
    material: 'Silk',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/792070653242421922.jpg',
      'women/SatinMidiSkirtsamping.jpg',
      'women/SatinMidiSkirtbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Satin Midi Skirt features a flowing A-line shape in a soft cream tone. Its smooth, silky finish catches the light and creates elegant movement with every step.',
      'Made from silk, it looks beautiful with a fitted top for contrast or a simple knit for an easy daytime look.'
    ]
  },
  
  // ===== Katalog MEN (sesuai men.html) =====
  {
    id: 'white-formal-shirt',
    collection: 'men',
    name: 'White Formal Shirt',
    tagline: 'Everyday Office Classic',
    oldPrice: null,
    price: 120000,
    rating: 4.9,
    reviews: '1.25k',
    category: 'Formal Wear',
    material: 'Premium Cotton',
    model: 'Slim Fit / Formal',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [{ name: 'White', css: 'sw-white' }],
    images: ['New%20Folder/Classic%20Men%E2%80%99s%20Formal%20Outfit%20_%20White%20Shirt%20%26%20Black%20Tie%20Aesthetic.jpeg',
              'New%20Folder/WhiteShirt1.jpg','New%20Folder/WhiteShirt2.jpg', 'New%20Folder/WhiteShirt3.jpg'
            ], 
            // isi path foto, mis. ['img/wfs-1.jpg', 'img/wfs-2.jpg', 'img/wfs-3.jpg']
    placeholder: 'r2',           // warna pengganti kalau belum ada foto (r1 / r2 / r3)
    description: [
      'White Formal Shirt is the perfect choice for a professional look that remains stylish and comfortable all day. Made from high-quality cotton blend fabric, this shirt offers a soft feel, breathability, and a neat fit. Its minimalist design makes it easy to pair with suits or smart-casual pieces.',
      'Additionally, its durable stitching ensures long-lasting use, making it a smart investment for your wardrobe.'
    ]
  },
  {
    id: 'Light-Blue-Formal-Shirt',
    collection: 'men',
    name: 'Light Blue Formal Shirt',
    tagline: 'Smart Office Blue',
    oldPrice: null,
    price: 99999,
    rating: 4.8,
    reviews: '860',
    category: 'Formal Wear',
    material: 'Wool Blend',
    model: 'Regular Fit / Formal',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Light Blue', css: 'sw-lightblue' }],
    images: ['New%20Folder/download%20(32).jpeg',
              'New%20Folder/Light%20Blue%20Formal%20Shirt%201.jpeg', 'New%20Folder/Light%20Blue%20Formal%20Shirt%202.jpeg'
            ],
    placeholder: 'r1',
    description: [
      'Light Blue Formal Shirt brings a calm, polished tone to your workweek. Its soft sky-blue shade looks fresh on its own and pairs easily with cream, beige, or navy trousers.',
      'Cut in a regular fit with a clean collar and button front, it stays comfortable from morning meetings to evening plans.'
    ]
  },
  {
    id: 'Black-Formal-Shirt',
    collection: 'men',
    name: 'Black Formal Shirt',
    tagline: 'Relaxed Evening Look',
    oldPrice: null,
    price: 111000,
    rating: 4.7,
    reviews: '540',
    category: 'Casual Wear',
    material: 'Cotton',
    model: 'Regular Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Black', css: 'sw-black' }],
    images: ['New%20Folder/download%20(36).jpeg',
              'New%20Folder/Black%20Formal%20Shirt%201.jpeg', 'New%20Folder/Black%20Formal%20Shirt%202.jpeg'
            ],
    placeholder: 'r2',
    description: [
      'Black Formal Shirt is a sharp wardrobe staple with a relaxed edge. Its deep black colour gives a sleek, put-together look, whether worn with a tie or left open at the collar.',
      'Made from soft cotton in a regular fit, it is breathable and easy to wear for dinners, events, or a polished night out.'
    ]
  },
  {
    id: 'Sage-knit-polo-shirt',
    collection: 'men',
    name: 'Sage Knit Polo Shirt',
    tagline: 'Textured Casual Style',
    oldPrice: null,
    price: 105000,
    rating: 4.8,
    reviews: '720',
    category: 'Casual Wear',
    material: 'Knit Cotton',
    model: 'Slim Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Sage Green', css: 'sw-sage' }],
    images: ['New%20Folder/Elevate%20Your%20Style_%20Top%20Men_s%20Formal%20and%20Smart%20Casual%20Fashion%20Trends%202024.jpeg',
              'New%20Folder/TopMen_s1.jpg', 'New%20Folder/TopMen_s2.jpg', 'New%20Folder/TopMen_s1.jpg'
            ],
    placeholder: 'r3',
    description: [
      'Sage Knit Polo Shirt adds texture and softness to a casual outfit. Its muted sage green is easy to match with beige, white, or earthy-toned bottoms.',
      'Made from knit cotton with a slim, casual fit, it feels light on the skin and keeps its shape through everyday wear.'
    ]
  },
  {
    id: 'Textured-Stripe-Shirt',
    collection: 'men',
    name: 'Textured Stripe Shirt',
    tagline: 'Blue and White',
    oldPrice: null,
    price: 199999,
    rating: 5,
    reviews: '740',
    category: 'Casual Wear',
    material: 'Cotton',
    model: 'Regular Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Blue Stripe', css: 'sw-bluestripe' }],
    images: ['New%20Folder/download%20(34).jpeg',
              'New%20Folder/Textured%20Stripe%20Shirt%201.jpeg', 'New%20Folder/Textured%20Stripe%20Shirt%202.jpeg'
            ],
    placeholder: 'r2',
    description: [
      'Textured Stripe Shirt features classic blue and white stripes with a subtle woven texture. It gives a smart-casual look that works with tailored trousers or relaxed pants alike.',
      'Made from breathable cotton in a regular fit, it is comfortable to wear all day, with sleeves that can be worn down or rolled up.'
    ]
  },
  {
    id: 'Dark-Brown-Trousers',
    collection: 'men',
    name: 'Dark Brown Trousers',
    tagline: 'Pleated Tailored Cut',
    oldPrice: null,
    price: 299000,
    rating: 5,
    reviews: '740',
    category: 'Casual Wear',
    material: 'Wool',
    model: 'Regular Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Dark Brown', css: 'sw-darkbrown' }],
    images: ['New%20Folder/download%20(33).jpeg',
              'New%20Folder/Dark%20Brown%20Trousers%201.jpeg', 'New%20Folder/Dark%20Brown%20Trousers%202.jpeg'
            ],
    placeholder: 'r2',
    description: [
      'Dark Brown Trousers have a pleated, tailored cut with a relaxed, wide-leg drape. The rich brown tone is a refined alternative to black and pairs well with cream, white, or beige shirts.',
      'Made from wool for structure and comfort, they hold a neat shape and are easy to dress up or down.'
    ]
  },
  {
    id: 'Beige-Chino-Pants',
    collection: 'men',
    name: 'Beige Chino Pants',
    tagline: 'Everyday Casual Chino',
    oldPrice: null,
    price: 189999,
    rating: 5,
    reviews: '740',
    category: 'Casual Wear',
    material: 'Cotton',
    model: 'Regular Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Beige', css: 'sw-beige' }],
    images: ['New%20Folder/download%20(35).jpeg',
              'New%20Folder/Beige%20Chino%20Pants%201.jpeg', 'New%20Folder/Beige%20Chino%20Pants%202.jpeg'
            ],
    placeholder: 'r2',
    description: [
      'Beige Chino Pants are an everyday essential. Their neutral beige shade works with almost any top, from crisp shirts to simple knits.',
      'Made from soft cotton in a regular fit, they are comfortable for long days and easy to style for casual or smart-casual occasions.'
    ]
  },
  {
    id: 'Navy-Co-Ord-Set',
    collection: 'men',
    name: 'Navy Co-Ord Set',
    tagline: 'The Navy Suit',
    oldPrice: null,
    price: 210000,
    rating: 5,
    reviews: '740',
    category: 'Casual Wear',
    material: 'Wool',
    model: 'Regular Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Navy', css: 'sw-navyblue' }],
    images: ['New%20Folder/download%20(37).jpeg',
              'New%20Folder/Navy%20Co-Ord%20Set%201.jpeg', 'New%20Folder/Navy%20Co-Ord%20Set%202.jpeg'
            ],
    placeholder: 'r2',
    description: [
      'Navy Co-Ord Set delivers a coordinated, tailored look in one easy choice. The deep navy tone is classic and professional, and it works well with light blue or white shirts.',
      'Made from wool in a regular fit, it has a smooth drape and a neat finish that suits office days and formal occasions.'
    ]
  },
  {
    id: 'Charcoal-Trousers',
    collection: 'men',
    name: 'Charcoal Trousers',
    tagline: 'The Modern Charcoal',
    oldPrice: null,
    price: 230000,
    rating: 4,
    reviews: '740',
    category: 'Casual Wear',
    material: 'Wool',
    model: 'Regular Fit / Casual',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Charcoal', css: 'sw-charcoal' }],
    images: ['New%20Folder/download%20(38).jpeg',
              'New%20Folder/Charcoal%20Trousers%201.jpeg', 'New%20Folder/Charcoal%20Trousers%202.jpeg'
            ],
    placeholder: 'r2',
    description: [
      'Charcoal Trousers are a modern take on formal tailoring. The deep grey shade is versatile and pairs easily with white, light blue, or pale-toned shirts.',
      'Made from wool with a straight, regular fit, they keep a clean line and feel comfortable from the office to after-hours.'
    ]
  },
  // ===== Katalog WOMEN (sesuai women.html) =====
  {
    id: 'satin-midi-skirt',
    collection: 'women',
    name: 'Satin Midi Skirt',
    tagline: 'The Cream Contrast',
    oldPrice: null,
    price: 95000,
    rating: 5,
    reviews: '329',
    category: 'Clothes',
    material: 'Silk',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/792070653242421922.jpg',
      'women/SatinMidiSkirtsamping.jpg',
      'women/SatinMidiSkirtbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Satin Midi Skirt features a flowing A-line shape in a soft cream tone. Its smooth, silky finish catches the light and creates elegant movement with every step.',
      'Made from silk, it looks beautiful with a fitted top for contrast or a simple knit for an easy daytime look.'
    ]
  },
  {
    id: 'pleated-skirt',
    collection: 'women',
    name: 'Pleated Skirt',
    tagline: 'The Butter Soft',
    oldPrice: null,
    price: 95000,
    rating: 4,
    reviews: '317',
    category: 'Clothes',
    material: 'Cotton',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/887138826592031920.jpg',
      'women/PleatedSkirtsamping.jpg',
      'women/PleatedSkirtbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Pleated Skirt has a gentle, buttery shade and fine pleats that fall into a graceful midi length. It is light, airy, and effortlessly feminine.',
      'Made from soft cotton, it pairs well with a simple white top and flat sandals or heels.'
    ]
  },
  {
    id: 'camel-wrap-coat',
    collection: 'women',
    name: 'Camel Wrap Coat',
    tagline: 'The Warm Layer',
    oldPrice: null,
    price: 95000,
    rating: 4,
    reviews: '299',
    category: 'Clothes',
    material: 'Wool',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/1116400195143810805.jpg',
      'women/CamelWrapCoatsamping.jpg',
      'women/CamelWrapCoatbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Camel Wrap Coat is a warm layer in a timeless camel shade. Its wrap silhouette and tied waist create a flattering shape that works over almost any outfit.',
      'Made from wool for warmth and a refined drape, it is a lasting piece for cooler days and polished looks.'
    ]
  },
  {
    id: 'soft-neutral-set',
    collection: 'women',
    name: 'Soft Neutral Set',
    tagline: 'The Quiet Elegance',
    oldPrice: null,
    price: 95000,
    rating: 3,
    reviews: '469',
    category: 'Clothes',
    material: 'Linen',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/Eleg%C3%A2ncia%20Acess%C3%ADvel.jpg',
      'women/SoftNeutralSetsamping.jpg',
      'women/SoftNeutralSetbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Soft Neutral Set is all about quiet elegance. A relaxed cream top with a tied waist and a skirt with a subtle side slit create a calm, cohesive look.',
      'Made from breathable linen, it feels light and natural, which makes it ideal for warm days and easy styling.'
    ]
  },
  {
    id: 'spring-neutral-set',
    collection: 'women',
    name: 'Spring Neutral Set',
    tagline: 'The Designer Look',
    oldPrice: null,
    price: 95000,
    rating: 5,
    reviews: '284',
    category: 'Clothes',
    material: 'Linen',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/Elevated%20Neutral%20Spring%20Outfit%20That%20Looks%20Designer.jpg',
      'women/SpringNeutralSetsamping.jpg',
      'women/SpringNeutralSetbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Spring Neutral Set pairs a draped taupe blouse with a cream pleated midi skirt for a designer-inspired look. The soft, earthy tones blend into a refined, balanced outfit.',
      'Made from lightweight linen, it is comfortable and polished for brunches, work, and special occasions.'
    ]
  },
  {
    id: 'beige-co-ord-set',
    collection: 'women',
    name: 'Beige Co-ord Set',
    tagline: 'The Easy Tone',
    oldPrice: null,
    price: 95000,
    rating: 4,
    reviews: '230',
    category: 'Clothes',
    material: 'Linen',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/AI%20Fashion%20Photoshoot.jpg',
      'women/BeigeCo-ordSetsamping.jpg',
      'women/BeigeCo-ordSetbelakang.jpg'
    ],
    placeholder: 'r1',
    description: [
      'Beige Co-ord Set combines a softly gathered blouse with relaxed wide-leg trousers in matching warm tones. The belted waist adds shape while the overall look stays easy and elegant.',
      'Made from breathable linen, it is simple to wear and effortlessly stylish.'
    ]
  },
  {
    id: 'holiday-ensemble',
    collection: 'women',
    name: 'Holiday Ensemble',
    tagline: 'The Chic Dinner',
    oldPrice: null,
    price: 95000,
    rating: 3,
    reviews: '194',
    category: 'Clothes',
    material: 'Silk',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: [
      'women/Effortlessly%20Chic%20Holiday%20Dinner%20Ensemble.jpg',
      'women/HolidayEnsemblesamping.jpg',
      'women/HolidayEnsemblebelakang.jpg'   
    ],
    placeholder: 'r1',
    description: [
      'Holiday Ensemble is made for chic dinners and festive gatherings. A cropped cream blazer paired with high-waisted wide-leg trousers creates a sleek, modern silhouette.',
      'Made from silk for a smooth feel and graceful drape, it looks refined with minimal accessories.'
    ]
  },
  {
    id: 'white-shirt',
    collection: 'women',
    name: 'White Shirt',
    tagline: 'The Wardrobe Foundation',
    oldPrice: null,
    price: 95000,
    rating: 5,
    reviews: '254',
    category: 'Clothes',
    material: 'Cotton',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: ['women/White%20Shirt%20Styling%20_%20Wardrobe%20Foundation.jpg'],
    placeholder: 'r1',
    description: [
      'White Shirt is the foundation of a good wardrobe. Its soft, voluminous shape and clean white colour look elegant with tailored trousers and simple accessories.',
      'Made from soft cotton, it is breathable and comfortable, and easy to style for work, weekends, and everything in between.'
    ]
  },
  {
    id: 'linen-co-ord',
    collection: 'women',
    name: 'Linen Co-ord',
    tagline: 'The Cream Mix',
    oldPrice: null,
    price: 95000,
    rating: 4,
    reviews: '359',
    category: 'Clothes',
    material: 'Linen',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: ['women/download.jpg'],
    placeholder: 'r1',
    description: [
      'Linen Co-ord is a relaxed set in a creamy neutral tone. A softly structured shirt and belted trousers create an effortless, matching look.',
      'Made from airy linen, it keeps you cool and comfortable while looking polished.'
    ]
  },
  {
    id: 'clean-elegant-set',
    collection: 'women',
    name: 'Clean Elegant Set',
    tagline: 'The Daily Calm',
    oldPrice: null,
    price: 95000,
    rating: 4,
    reviews: '123',
    category: 'Clothes',
    material: 'Cotton',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: ['women/Inspira%C3%A7%C3%A3o%20clean%20e%20elegante.jpg'],
    placeholder: 'r1',
    description: [
      'Clean Elegant Set is designed for calm, everyday polish. A delicate ruffled blouse paired with tailored beige trousers gives a soft yet put-together look.',
      'Made from comfortable cotton, it is easy to wear all day and simple to dress up or down.'
    ]
  },
  {
    id: 'minimal-neutral-outfit',
    collection: 'women',
    name: 'Minimal Neutral Outfit',
    tagline: 'The Indoor Neutral',
    oldPrice: null,
    price: 95000,
    rating: 5,
    reviews: '113',
    category: 'Clothes',
    material: 'Cotton',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: ['women/Minimal%20Indoor%20Neutral%20OOTD.jpg'],
    placeholder: 'r1',
    description: [
      'Minimal Neutral Outfit keeps things simple and refined. A cosy ribbed sweater in warm beige pairs with clean white wide-leg trousers for a relaxed, elevated look.',
      'Made from soft cotton, it feels comfortable against the skin and fits easily into any neutral wardrobe.'
    ]
  },
  {
    id: 'wide-leg-trousers',
    collection: 'women',
    name: 'Wide-Leg Trousers',
    tagline: 'The Everyday Black',
    oldPrice: null,
    price: 95000,
    rating: 3,
    reviews: '220',
    category: 'Clothes',
    material: 'Wool',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', css: 'sw-white' }, { name: 'Black', css: 'sw-black' }, { name: 'Grey', css: 'sw-grey' }],
    images: ['women/Inspira%C3%A7%C3%A3o%20clean%20para%20o%20dia%20a%20dia.jpg'],
    placeholder: 'r1',
    description: [
      'Wide-Leg Trousers are an everyday black essential. The high waist and flowing leg create a long, elegant line that pairs with both fitted tops and relaxed knits.',
      'Made from wool for a clean drape and lasting shape, they are versatile enough for the office or a casual outing.'
    ]
  },
    // ===== Katalog ACCESSORIES (sesuai accessories.html) =====
  {
    id: 'Structured-Handbag', 
    collection: 'accessories', 
    name: 'Structured Handbag', 
    tagline: 'The Cream Classic',
    oldPrice: null, 
    price: 100000, 
    rating: 5,
    reviews: '149', 
    category: 'Accessories', 
    material: 'Leather',
    sizes: [], 
    colors: [{ name: 'Gold',   css: 'sw-gold' },
      { name: 'Silver', css: 'sw-silver' }], 
    images: ['accessoris/Camel%20Leather%20Tote%20in%20Hand.jpg','accessoris/cmel2.jpg','accessoris/cmel3.jpg'], placeholder: 'r1',
    description: [
      'Structured Handbag is a classic top-handle design with a clean, boxy shape and a smooth flap closure. Its warm tone adds polish to neutral outfits.',
      'Made from leather, it is roomy enough for daily essentials and available with gold or silver hardware.'
    ]
  },
  {
    id: 'Structured-Handbag2', 
    collection: 'accessories', 
    name: 'Structured Handbag', 
    tagline: 'The Cream Classic',
    oldPrice: null, 
    price: 95000, 
    rating: 5,
    reviews: '129', 
    category: 'Accessories', 
    material: 'Leather',
    sizes: [], 
    colors: [{ name: 'Gold',   css: 'sw-gold' },
      { name: 'Silver', css: 'sw-silver' }], 
    images: ['accessoris/download%20(9).jpg'], placeholder: 'r1',
    description: [
      'Structured Handbag in cream features a compact top-handle shape with a rounded handle and a neat front clasp. Its soft, light tone suits both casual and dressy outfits.',
      'Made from leather, it holds its shape well and is available with gold or silver hardware.'
    ]
  },
  {
    id: 'silk-scarf-the-styled-knot', collection: 'accessories', name: 'Silk Scarf', tagline: 'The Styled Knot',
    oldPrice: null, price: 95000, rating: 4, reviews: '178', category: 'Accessories', material: 'Silk',
    sizes: [], colors: [{ name: 'White',   css: 'sw-white' }, { name: 'Cream',   css: 'sw-cream' }], 
    images: ['accessoris/Transforme%20Seu%20Look%20com%20Apenas%20um%20Len%C3%A7.jpg','accessoris/seu2.jpeg','accessoris/seu3.jpeg'], placeholder: 'r1',
    description: [
      'Silk Scarf in The Styled Knot design is a versatile accessory with a black-and-cream pattern. Wear it knotted at the neck, tied on a bag, or looped through a waistband.',
      'Made from smooth silk, it is lightweight and adds a refined finishing touch to any outfit.'
    ]
  },
  {
    id: 'silk-scarf-the-soft-blue', collection: 'accessories', name: 'Silk Scarf', tagline: 'The Soft Blue',
    oldPrice: null, price: 95000, rating: 4, reviews: '321', category: 'Accessories', material: 'Silk',
    sizes: [], colors: [{ name: 'Blue',   css: 'sw-blue' }, { name: 'White',   css: 'sw-white' }], 
    images: ['accessoris/download%20%288%29.jpg','accessoris/dwnld8_2.jpeg','accessoris/dwnld8_3.jpeg'], placeholder: 'r1',
    description: [
      'Silk Scarf in The Soft Blue features light blue and white tones that bring a fresh, airy feel. It looks lovely tied at the neck or draped over a crisp white blouse.',
      'Made from soft silk, it is light, smooth, and easy to style.'
    ]
  },
  {
    id: 'silk-scarf-the-printed-silk', collection: 'accessories', name: 'Silk Scarf', tagline: 'The Printed Silk',
    oldPrice: null, price: 95000, rating: 3, reviews: '266', category: 'Accessories', material: 'Silk',
    sizes: [], colors: [{ name: 'Brown',   css: 'sw-brown' }, { name: 'Silver',   css: 'sw-silver' }], 
    images: ['accessoris/download%20%287%29.jpg','accessoris/2.jpeg'], placeholder: 'r1',
    description: [
      'Silk Scarf in The Printed Silk design has a warm caramel and cream stripe pattern. Knot it around the neck or wear it loosely for a classic, elegant look.',
      'Made from smooth silk, it feels light and luxurious and complements neutral outfits.'
    ]
  },
  {
    id: 'sunglasses-the-everyday-frame', collection: 'accessories', name: 'Sunglasses', tagline: 'The Everyday Frame',
    oldPrice: null, price: 95000, rating: 5, reviews: '328', category: 'Accessories', material: 'Acetate',
    sizes: [], colors: [{ name: 'Black',   css: 'sw-black' } ], 
    images: ['accessoris/Otra%20Frankie%20Sunglasses.jpg','accessoris/otra2.jpeg','accessoris/otra3.jpeg'], placeholder: 'r1',
    description: [
      'Sunglasses in The Everyday Frame style have a slim rectangular frame and dark lenses. The simple, modern design suits any face shape and any outfit.',
      'Made with a lightweight acetate frame, they are comfortable for all-day wear.'
    ]
  },
  {
    id: 'sunglasses-the-black-classic', collection: 'accessories', name: 'Sunglasses', tagline: 'The Black Classic',
    oldPrice: null, price: 95000, rating: 4, reviews: '309', category: 'Accessories', material: 'Acetate',
    sizes: [], colors: [{ name: 'Black',   css: 'sw-black' }], images: ['accessoris/download%20%285%29.jpg'], placeholder: 'r1',
    description: [
      'Sunglasses in The Black Classic style feature a timeless black frame with dark lenses. A sharp, minimal design that works with casual and formal outfits.',
      'Made with a durable acetate frame, they are light and comfortable to wear.'
    ]
  },
  {
    id: 'sunglasses-the-sleek-dark', collection: 'accessories', name: 'Sunglasses', tagline: 'The Sleek Dark',
    oldPrice: null, price: 95000, rating: 3, reviews: '112', category: 'Accessories', material: 'Acetate',
    sizes: [], colors: [{ name: 'grey',   css: 'sw-grey' }, { name: 'Silver',   css: 'sw-silver' }], images: ['accessoris/download%20%284%29.jpg'], placeholder: 'r1',
    description: [
      'Sunglasses in The Sleek Dark style feature a slim, lightweight frame with a clean, modern shape. The minimal design adds a subtle finishing touch to everyday looks.',
      'Made with an acetate frame, they are comfortable and easy to style.'
    ]
  },
  {
    id: 'sunglasses-the-vintage-tortoise', collection: 'accessories', name: 'Sunglasses', tagline: 'The Vintage Tortoise',
    oldPrice: null, price: 95000, rating: 5, reviews: '91', category: 'Accessories', material: 'Acetate',
    sizes: [], colors: [{ name: 'Black',   css: 'sw-black' }], 
    images: ['accessoris/Kendall%20Jenner.jpg','accessoris/kcmt2.jpeg','accessoris/kcmt3.jpeg'], placeholder: 'r1',
    description: [
      'Sunglasses in The Vintage Tortoise style have a narrow, retro-inspired shape with dark lenses. They add a bold, stylish edge to simple outfits.',
      'Made with a sturdy acetate frame, they are comfortable and durable for daily wear.'
    ]
  },
  {
    id: 'earrings', collection: 'accessories', name: 'Earrings', tagline: 'The Gold Drop',
    oldPrice: null, price: 95000, rating: 4, reviews: '89', category: 'Accessories', material: 'Gold Plated',
    sizes: [], colors: [{ name: 'Gold',   css: 'sw-gold' }, { name: 'Silver',   css: 'sw-silver' }], 
    images: ['accessoris/Earrings.jpg','accessoris/ering2.jpeg','accessoris/ering3.jpeg'], placeholder: 'r1',
    description: [
      'Earrings in The Gold Drop design combine a gold-plated finish with a graceful drop shape and a soft pearl accent. They add quiet elegance to any look.',
      'Lightweight and comfortable, they are made from gold-plated metal and are suitable for both daily wear and special occasions.'
    ]
  },
  {
    id: 'gold-bangle', collection: 'accessories', name: 'Gold Bangle', tagline: 'The Minimal Gold',
    oldPrice: null, price: 95000, rating: 4, reviews: '294', category: 'Accessories', material: 'Gold Plated',
    sizes: [], colors: [{ name: 'Navy',   css: 'sw-navy' }, { name: 'Rosegold',   css: 'sw-rosegold' }], 
    images: ['accessoris/download%20%282%29.jpg','accessoris/bngle2.jpeg','accessoris/bngle3.jpeg'], placeholder: 'r1',
    description: [
      'Gold Bangle is a minimal, elegant piece designed to be worn alone or stacked with other bracelets. Its slim profile adds a subtle touch of shine to your wrist.',
      'Made with a gold-plated finish, it is light, comfortable, and easy to pair with any outfit.'
    ]
  },
  {
    id: 'beaded-bracelet', collection: 'accessories', name: 'Beaded Bracelet', tagline: 'The Earthy Beads',
    oldPrice: null, price: 95000, rating: 5, reviews: '356', category: 'Accessories', material: 'Natural Beads',
    sizes: [], colors: [{ name: 'Black',   css: 'sw-black' }], images: ['accessoris/download%20%281%29.jpg'], placeholder: 'r1',
    description: [
      'Beaded Bracelet features natural beads in earthy tones for a calm, organic look. It is a delicate piece that works on its own or layered with other accessories.',
      'Made from natural beads, each bracelet has its own subtle character and adds a personal touch to any outfit.'
    ]
  },
  {
    id: 'chain-bracelet', collection: 'accessories', name: 'Chain Bracelet', tagline: 'The Fine Link',
    oldPrice: null, price: 95000, rating: 3, reviews: '484', category: 'Accessories', material: 'Stainless Steel',
    sizes: [], colors: [], images: ['accessoris/693695148901503689.jpg'], placeholder: 'r1',
    description: [
      'Chain Bracelet features fine links in a polished metal finish. Its slim design sits comfortably on the wrist and pairs easily with watches and other bracelets.',
      'Made from durable stainless steel, it is built for everyday wear and stays shiny with simple care.'
    ]
  }
];
