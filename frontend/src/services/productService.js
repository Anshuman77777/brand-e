// Initial mock data tailored to the wireframe categories: Makeup, Clothes, Jewellery, Electronics
export const INITIAL_PRODUCTS = [
  // Makeup Category
  {
    id: 'mk-1',
    name: 'Velvet Matte Lipstick Set',
    category: 'Makeup',
    price: 1499,
    description: 'Long-lasting hydra-matte liquid lipsticks in 4 signature nude and crimson shades.',
    imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'mk-2',
    name: 'Luminous Glow Foundation',
    category: 'Makeup',
    price: 2200,
    description: 'Lightweight buildable foundation with hyaluronic acid for radiant 24-hour hydration.',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'mk-3',
    name: 'Rose Gold Eyeshadow Palette',
    category: 'Makeup',
    price: 1850,
    description: '12 highly pigmented matte and shimmer warm neutral eyeshadow shades.',
    imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'mk-4',
    name: 'Volumizing Waterproof Mascara',
    category: 'Makeup',
    price: 999,
    description: 'Smudge-proof lash lift mascara providing extreme volume and length.',
    imageUrl: 'https://images.unsplash.com/photo-1591360236480-4ed861025fa1?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'mk-5',
    name: 'Soft Radiance Blush Compact',
    category: 'Makeup',
    price: 1250,
    description: 'Silky powder blush giving a natural healthy flush with subtle sheen.',
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80',
  },

  // Clothes Category
  {
    id: 'cl-1',
    name: 'Embroidered Silk Anarkali Suit',
    category: 'Clothes',
    price: 5999,
    description: 'Hand-embroidered pure silk Anarkali suit with gold zardozi detailing and matching dupatta.',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cl-2',
    name: 'Handcrafted Cotton Kurti',
    category: 'Clothes',
    price: 1899,
    description: 'Breathable block-printed casual cotton kurti styled with subtle mirror work.',
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cl-3',
    name: 'Tailored Linen Blazer',
    category: 'Clothes',
    price: 3499,
    description: 'Structured single-breasted linen blend blazer perfect for summer corporate chic.',
    imageUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cl-4',
    name: 'Designer Georgette Saree',
    category: 'Clothes',
    price: 4500,
    description: 'Lightweight flowing georgette saree featuring intricate lace borders.',
    imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=400&q=80',
  },

  // Jewellery Category
  {
    id: 'jw-1',
    name: 'Kundan Choker Necklace Set',
    category: 'Jewellery',
    price: 7500,
    description: 'Traditional Kundan studded choker necklace set with pearl drops and matching earrings.',
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'jw-2',
    name: 'Gold Plated Jhumka Earrings',
    category: 'Jewellery',
    price: 1499,
    description: 'Antique finish handcrafted jhumka earrings featuring floral motifs.',
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'jw-3',
    name: 'Sterling Silver Crystal Ring',
    category: 'Jewellery',
    price: 1999,
    description: '925 sterling silver solitaire ring set with brilliant zirconia crystal.',
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'jw-4',
    name: 'Temple Work Gold Bangle Pair',
    category: 'Jewellery',
    price: 3200,
    description: 'Intricately carved traditional temple pattern gold-toned openable bangles.',
    imageUrl: 'https://images.unsplash.com/photo-1611591475179-be2542658cd8?auto=format&fit=crop&w=400&q=80',
  },

  // Electronics Category
  {
    id: 'el-1',
    name: 'Noise-Cancelling Wireless Earbuds',
    category: 'Electronics',
    price: 4999,
    description: 'True wireless stereo earbuds with active noise cancellation and 32h playback.',
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'el-2',
    name: 'Smart AMOLED Fitness Watch',
    category: 'Electronics',
    price: 3299,
    description: 'Full touch AMOLED display smartwatch with heart rate & SpO2 tracking.',
    imageUrl: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'el-3',
    name: 'Portable Bluetooth Speaker',
    category: 'Electronics',
    price: 2499,
    description: 'Waterproof IPX7 outdoor bluetooth speaker with deep bass boost.',
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'el-4',
    name: 'Ergonomic Vertical Wireless Mouse',
    category: 'Electronics',
    price: 1599,
    description: 'Natural posture ergonomic mouse with dual bluetooth and 2.4G wireless connection.',
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=400&q=80',
  },
]

/**
 * AI Intelligence Helper matching wireframe description:
 * "AI will suggest the Price and Category for the product"
 */
export function suggestCategoryAndPrice(name, description) {
  const text = (name + ' ' + description).toLowerCase()

  let category = 'Makeup'
  let suggestedPrice = 1499

  if (
    text.includes('shirt') ||
    text.includes('saree') ||
    text.includes('kurti') ||
    text.includes('dress') ||
    text.includes('pant') ||
    text.includes('cloth') ||
    text.includes('blazer') ||
    text.includes('suit') ||
    text.includes('wear') ||
    text.includes('top')
  ) {
    category = 'Clothes'
    suggestedPrice = 2499
  } else if (
    text.includes('necklace') ||
    text.includes('ring') ||
    text.includes('earring') ||
    text.includes('jhumka') ||
    text.includes('jewel') ||
    text.includes('gold') ||
    text.includes('silver') ||
    text.includes('bangle') ||
    text.includes('pendant') ||
    text.includes('chain')
  ) {
    category = 'Jewellery'
    suggestedPrice = 3500
  } else if (
    text.includes('earbud') ||
    text.includes('headphone') ||
    text.includes('phone') ||
    text.includes('speaker') ||
    text.includes('watch') ||
    text.includes('gadget') ||
    text.includes('mouse') ||
    text.includes('keyboard') ||
    text.includes('camera') ||
    text.includes('electric')
  ) {
    category = 'Electronics'
    suggestedPrice = 2999
  } else if (
    text.includes('lipstick') ||
    text.includes('cream') ||
    text.includes('makeup') ||
    text.includes('foundation') ||
    text.includes('blush') ||
    text.includes('mascara') ||
    text.includes('serum') ||
    text.includes('skin')
  ) {
    category = 'Makeup'
    suggestedPrice = 1299
  }

  return {
    category,
    suggestedPrice,
  }
}
