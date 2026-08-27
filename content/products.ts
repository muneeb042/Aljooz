import type { Product, ProductImage } from '@/lib/commerce/types';
import { variantsByProduct } from './pricing';
import manifest from './image-manifest.json';

/* ---------------------------------------------------------------------------
 * The AL-JOOZ catalogue.
 *
 * Product prose is transcribed from the supplied Description.txt files, with
 * emoji stripped and lists lifted into `highlights` / `howToUse`. Wording and
 * claims are preserved as AL-JOOZ wrote them — nothing is embellished, and no
 * certification, partnership or statistic is added.
 *
 * The exceptions, all flagged with `copyNeedsApproval`:
 *   - the two Black Forest Honey SKUs, which arrived without a description
 *   - Acacia Honey, Saffron Honey, Kahwa Sugar Free, Kashmiri Whole Chilli,
 *     Kashmiri Chilli Powder and Kashmiri Rajma, added from the 2026-08-27
 *     price list with no description supplied. Drafted in the brand's voice,
 *     carrying no claim AL-JOOZ has not already made in writing elsewhere.
 * ------------------------------------------------------------------------- */

interface ProductSeed {
  slug: string;
  name: string;
  subtitle: string;
  categoryId: string;
  shortDescription: string;
  description: string[];
  highlights: string[];
  origin: string;
  howToUse: string[];
  storage: string;
  tags: string[];
  keywords: string[];
  featured?: boolean;
  bestseller?: boolean;
  copyNeedsApproval?: boolean;
  /** Alt text for the first (front-of-pack) photograph. */
  heroAlt: string;
  /** Noun used to build alt text for the remaining photographs. */
  packNoun: string;
}

const seeds: ProductSeed[] = [
  // ===== Dry Fruits ========================================================
  {
    slug: 'kashmiri-walnut-kernels',
    name: 'Kashmiri Walnut Kernels',
    subtitle: 'Hand-shelled, naturally light kernels',
    categoryId: 'dry-fruits',
    shortDescription:
      'Walnut kernels sourced from Kashmiri orchards, hand-shelled and hygienically packed.',
    description: [
      'Experience the pure taste of the Himalayas with AL-JOOZ Kashmiri Walnut Kernels, sourced directly from the fertile orchards of Kashmir. Carefully hand-shelled and hygienically packed, these walnut kernels are naturally light in colour, fresh in taste, and rich in nutrition, just as nature intended.',
      'Kashmiri walnuts are globally known for their high oil content, crunchy texture, and superior flavour. Free from chemicals, preservatives, and artificial whitening, our walnut kernels retain their natural appearance and authentic goodness.',
      'Perfect for daily consumption, baking, cooking, or snacking, AL-JOOZ walnut kernels deliver both taste and health in every bite.',
    ],
    highlights: [
      'Authentic Kashmiri walnuts',
      'Grown in the Himalayan climate',
      'Rich in Omega-3 fatty acids',
      'Supports heart and brain health',
      'High in antioxidants and plant protein',
      'No chemicals, no preservatives, no artificial whitening',
    ],
    origin: 'Sourced directly from walnut orchards in Kashmir, India.',
    howToUse: [
      'Eat raw as a healthy snack',
      'Add to salads, desserts, smoothies and cereals',
      'Use in baking, gravies, or traditional recipes',
    ],
    storage:
      'Keep in a cool, dry place away from direct sunlight. Once opened, transfer to an airtight container; refrigeration keeps the kernels fresher for longer.',
    tags: ['bestseller', 'nuts', 'omega-3'],
    keywords: ['walnut', 'walnuts', 'kernels', 'akhrot', 'dry fruit', 'nuts'],
    featured: true,
    bestseller: true,
    heroAlt:
      'A pack of AL-JOOZ Kashmiri Walnut Kernels beside a bowl of light-coloured shelled walnuts',
    packNoun: 'Kashmiri Walnut Kernels pack',
  },
  {
    slug: 'kashmiri-mamra-badam',
    name: 'Kashmiri Mamra Badam',
    subtitle: 'A rare Himalayan almond variety',
    categoryId: 'dry-fruits',
    shortDescription:
      'Unpolished Mamra almonds grown in the valleys of Kashmir, handpicked and hygienically packed.',
    description: [
      'Savour the richness of nature with AL-JOOZ Kashmiri Mamra Badam, one of the rarest and most nutritious almond varieties grown in the pristine valleys of Kashmir. Naturally cultivated in the Himalayan climate, Mamra almonds are known for their distinct shape, rich taste, and superior nutritional value compared to regular almonds.',
      'Carefully handpicked and hygienically packed, these almonds are 100% natural, unpolished, and chemical-free, ensuring you receive pure goodness in every bite. Rich in healthy fats, protein, fibre, and antioxidants, Kashmiri Mamra Badam supports brain health, immunity, energy, and overall wellness.',
    ],
    highlights: [
      'Authentic Kashmiri Mamra almonds',
      'Grown in Himalayan climatic conditions',
      'Rich in protein, healthy fats and antioxidants',
      'Supports brain health and memory',
      'Boosts energy and immunity',
      'No polishing, no chemicals, no preservatives',
    ],
    origin: 'Grown in the valleys of Kashmir, India.',
    howToUse: [
      'Soak 3–5 almonds overnight and eat them in the morning',
      'Add to milk, smoothies, desserts or cereals',
      'Eat raw as a healthy daily snack',
    ],
    storage:
      'Store in a cool, dry place in an airtight container. Keep away from moisture and strong odours.',
    tags: ['bestseller', 'nuts', 'mamra'],
    keywords: ['almond', 'almonds', 'badam', 'mamra', 'dry fruit', 'nuts'],
    featured: true,
    bestseller: true,
    heroAlt: 'AL-JOOZ Kashmiri Mamra Badam packaging with unpolished almonds spilling from a bowl',
    packNoun: 'Kashmiri Mamra Badam pack',
  },

  // ===== Saffron ===========================================================
  {
    slug: 'kashmiri-saffron',
    name: 'Kashmiri Saffron',
    subtitle: 'Whole strands, hand-harvested kesar',
    categoryId: 'saffron',
    shortDescription:
      'Hand-harvested Kashmiri saffron with deep red stigmas, packed whole in an airtight container.',
    description: [
      'Discover the purity and aroma of AL-JOOZ Kashmiri Saffron, hand-harvested from the saffron fields of Kashmir and carefully packed to preserve its natural strength, colour, and fragrance. Kashmiri kesar is prized for its deep crimson strands, strong aroma, and high crocin content.',
      'Our saffron is pure and unadulterated, making it suitable for culinary use, wellness rituals, and traditional remedies.',
    ],
    highlights: [
      'Deep red stigmas with no yellow or white parts',
      'Strong natural aroma and rich flavour',
      'High crocin, safranal and picrocrocin content',
      'Naturally dried using traditional methods',
      'Grown at high altitude in Kashmir’s climate',
      'No artificial colour or additives',
    ],
    origin: 'Hand-harvested from saffron fields in Kashmir, India.',
    howToUse: [
      'Soak 2–3 strands in warm milk or water before use',
      'Add to kahwa, kheer, desserts, rice and curries',
      'Can be used in beauty rituals and skincare',
    ],
    storage:
      'Keep in the airtight container it arrives in, away from light, heat and moisture. Stored properly, saffron holds its colour and aroma for a long time.',
    tags: ['bestseller', 'kesar', 'premium'],
    keywords: ['saffron', 'kesar', 'zafran', 'kashmiri saffron', 'spice'],
    featured: true,
    bestseller: true,
    heroAlt: 'A jar of AL-JOOZ Kashmiri Saffron with deep crimson strands and saffron flowers',
    packNoun: 'Kashmiri Saffron container',
  },

  // ===== Honey =============================================================
  {
    slug: 'black-forest-honey-500g',
    name: 'Black Forest Honey — 500 g',
    subtitle: 'Raw honey from Kashmir’s blossoms',
    categoryId: 'honey',
    shortDescription: 'Raw Kashmiri honey in a 500 g jar, thick, dark and unpasteurised.',
    description: [
      'AL-JOOZ Black Forest Honey is gathered from the blossoms of Kashmir and filled into glass without pasteurising or thinning. It pours thick and dark, with the deeper, less floral character that forest honey carries.',
      'Because it is raw, colour and consistency shift a little from batch to batch, and the honey may crystallise in cold weather. Standing the jar in warm water returns it to a pouring consistency.',
    ],
    highlights: [
      'Gathered from Kashmiri forest and orchard blossom',
      'Raw and unpasteurised',
      'Thick, dark and full-flavoured',
      'Nothing added, nothing thinned',
      'Filled into glass',
    ],
    origin: 'Harvested from Kashmir’s blossoms.',
    howToUse: [
      'Stir into warm water, tea or kahwa',
      'Spoon over yoghurt, porridge or fruit',
      'Use in place of sugar in dressings and marinades',
    ],
    storage:
      'Store at room temperature with the lid closed. Do not refrigerate. Crystallisation is natural in raw honey — warm the jar gently to reverse it. Not suitable for children under one year.',
    tags: ['honey', 'raw'],
    keywords: ['honey', 'black forest honey', 'raw honey', 'shahad', 'kashmiri honey'],
    copyNeedsApproval: true,
    heroAlt: 'A 500 g jar of AL-JOOZ Black Forest Honey with a honey dipper and honeycomb',
    packNoun: 'Black Forest Honey 500 g jar',
  },
  {
    slug: 'black-forest-honey-1kg',
    name: 'Black Forest Honey — 1 kg',
    subtitle: 'The family jar',
    categoryId: 'honey',
    shortDescription: 'The same raw Kashmiri forest honey in a 1 kg jar.',
    description: [
      'The same raw Black Forest Honey, filled into a 1 kg jar for households that get through it quickly. Gathered from the blossoms of Kashmir, filtered only enough to clear it, and never heated into anonymity.',
      'Raw honey moves with the seasons: expect the colour and thickness to differ a little between jars, and expect it to set in cold weather.',
    ],
    highlights: [
      'Gathered from Kashmiri forest and orchard blossom',
      'Raw and unpasteurised',
      'Thick, dark and full-flavoured',
      'Nothing added, nothing thinned',
      'Filled into glass',
    ],
    origin: 'Harvested from Kashmir’s blossoms.',
    howToUse: [
      'Stir into warm water, tea or kahwa',
      'Spoon over yoghurt, porridge or fruit',
      'Use in place of sugar in dressings and marinades',
    ],
    storage:
      'Store at room temperature with the lid closed. Do not refrigerate. Crystallisation is natural in raw honey — warm the jar gently to reverse it. Not suitable for children under one year.',
    tags: ['honey', 'raw', 'family size'],
    keywords: ['honey', 'black forest honey', 'raw honey', 'shahad', 'kashmiri honey', '1kg'],
    featured: true,
    bestseller: true,
    copyNeedsApproval: true,
    heroAlt: 'A 1 kg jar of AL-JOOZ Black Forest Honey beside honeycomb in a Himalayan forest',
    packNoun: 'Black Forest Honey 1 kg jar',
  },

  {
    slug: 'acacia-honey',
    name: 'Acacia Honey',
    subtitle: 'Pale, mild and slow to set',
    categoryId: 'honey',
    shortDescription:
      'A light, delicate honey gathered from acacia blossom, mild enough for anything you do not want to taste of honey.',
    description: [
      'AL-JOOZ Acacia Honey is gathered from acacia blossom and left as it came from the comb. It pours pale gold, almost clear, and carries a gentle floral sweetness rather than the deep resinous note of a forest honey.',
      'Acacia honey is slow to crystallise, so it stays liquid and spoonable far longer than most. That, and its mildness, make it the honey to reach for when you want sweetness without the flavour taking over — in tea, over yoghurt, or stirred into a dressing.',
      'Filtered only enough to clear it, never heated into anonymity.',
    ],
    highlights: [
      'Gathered from acacia blossom',
      'Pale, clear and mild in flavour',
      'Slow to crystallise, stays pourable',
      'Raw and unheated',
      'Nothing added, nothing blended in',
    ],
    origin: 'Gathered from acacia blossom in Kashmir.',
    howToUse: [
      'Stir into tea or warm water — it will not overpower the cup',
      'Spoon over yoghurt, porridge or fruit',
      'Use in dressings and marinades where a strong honey would dominate',
    ],
    storage: 'Keep the jar closed at room temperature, away from direct sunlight. Do not refrigerate.',
    tags: ['honey', 'raw'],
    keywords: ['acacia honey', 'raw honey', 'kashmiri honey', 'mild honey', 'natural sweetener'],
    copyNeedsApproval: true,
    heroAlt: 'AL-JOOZ Acacia Honey — product photography coming soon',
    packNoun: 'Acacia Honey jar',
  },

  {
    slug: 'saffron-honey',
    name: 'Saffron Honey',
    subtitle: 'Raw honey infused with Kashmiri saffron',
    categoryId: 'honey',
    shortDescription:
      'Raw Kashmiri honey infused with saffron threads, so both the colour and the aroma come from the flower.',
    description: [
      'AL-JOOZ Saffron Honey brings together the two things Kashmir is best known for. Raw honey is infused with Kashmiri saffron threads and left to take on their colour and aroma over time, rather than being coloured or flavoured after the fact.',
      'The result is a honey with a warm amber cast and the unmistakable floral, faintly earthy note of saffron behind the sweetness. It is a small luxury — most often taken by the spoon, stirred into warm milk, or served to a guest.',
      'Both ingredients are exactly what they say. Nothing is added to deepen the colour.',
    ],
    highlights: [
      'Raw honey infused with Kashmiri saffron',
      'Colour and aroma come from the saffron itself',
      'No added colour or artificial flavour',
      'A traditional way to take saffron',
      'An elegant choice for gifting',
    ],
    origin: 'Kashmiri honey infused with saffron from the fields of Pampore.',
    howToUse: [
      'Take a spoonful on its own',
      'Stir into warm milk at night, the traditional way',
      'Add to kahwa in place of sugar',
      'Spoon over desserts, kheer or fruit',
    ],
    storage: 'Keep the jar closed at room temperature, away from direct sunlight. Do not refrigerate.',
    tags: ['honey', 'saffron', 'gifting'],
    keywords: ['saffron honey', 'kesar honey', 'raw honey', 'kashmiri saffron', 'infused honey'],
    copyNeedsApproval: true,
    heroAlt: 'AL-JOOZ Saffron Honey — product photography coming soon',
    packNoun: 'Saffron Honey jar',
  },

  // ===== Tea & Kahwa =======================================================
  {
    slug: 'kashmiri-shahi-kahwa',
    name: 'Kashmiri Shahi Kahwa',
    subtitle: 'Instant kahwa blended with saffron',
    categoryId: 'tea-kahwa',
    shortDescription:
      'A traditional Shahi Kahwa instant mix blended with aromatic spices and Kashmiri saffron.',
    description: [
      'Experience the royal warmth of Kashmir with AL-JOOZ Kashmiri Kehwa, a traditional Shahi Kahwa instant mix inspired by centuries-old Kashmiri tea culture. Blended with aromatic spices and pure Kashmiri saffron, this kahwa offers a rich, soothing flavour and an authentic experience in every cup.',
      'Prepared using a carefully curated blend of traditional ingredients, AL-JOOZ Kashmiri Kehwa is light, refreshing, and naturally comforting. Known for its warming and digestive properties, it is well suited to cold weather, relaxation, and daily wellness rituals.',
      'Flavour: mild, aromatic and refreshing. Aroma: warm spices with saffron notes. Texture: light and smooth.',
    ],
    highlights: [
      'Authentic Kashmiri Shahi Kahwa',
      'Blended with pure saffron',
      'Naturally warming and soothing',
      'Instant mix — quick and easy to prepare',
      'No artificial flavours or colours',
      'Product of Kashmir, India',
    ],
    origin: 'Product of Kashmir, India.',
    howToUse: [
      'Add 1 teaspoon of AL-JOOZ Kashmiri Kehwa to a cup of hot water',
      'Stir well and steep for 2–3 minutes',
      'Sweeten if desired and enjoy hot',
    ],
    storage:
      'Keep the tin closed in a cool, dry place away from sunlight and strong smells. Use a dry spoon each time.',
    tags: ['bestseller', 'kahwa', 'saffron'],
    keywords: ['kahwa', 'kehwa', 'kahva', 'tea', 'green tea', 'saffron tea', 'shahi'],
    featured: true,
    bestseller: true,
    heroAlt:
      'An AL-JOOZ Kashmiri Shahi Kahwa tin beside a copper samovar and a cup of saffron kahwa',
    packNoun: 'Kashmiri Shahi Kahwa tin',
  },

  {
    slug: 'kashmiri-shahi-kahwa-sugar-free',
    name: 'Kashmiri Shahi Kahwa — Sugar Free',
    subtitle: 'The same blend, nothing sweet added',
    categoryId: 'tea-kahwa',
    shortDescription:
      'The Shahi Kahwa blend without added sugar — green tea, whole spices, almond and saffron, and nothing else.',
    description: [
      'AL-JOOZ Kashmiri Shahi Kahwa Sugar Free is the blend we make for anyone who would rather sweeten their own cup, or not sweeten it at all. Green tea leaf, whole spices, slivered almond and saffron — the same components as the original, with no sugar added to the mix.',
      'Without sugar the spice and the saffron come forward more plainly, and the tea reads drier and cleaner. Sweeten it yourself with honey if you like, or drink it as it is.',
      'Blended to be made in a cup rather than a samovar, so a single spoon in hot water is enough.',
    ],
    highlights: [
      'No sugar added',
      'Green tea with whole spices, almond and saffron',
      'Sweeten to your own taste, or not at all',
      'Made in a cup — no samovar needed',
      'Nothing artificial',
    ],
    origin: 'Blended in Kashmir from the valley\u2019s own spices and saffron.',
    howToUse: [
      'Add a teaspoon to a cup of hot water',
      'Let it stand for three to four minutes',
      'Sweeten with honey if you want it sweet',
      'Best without milk',
    ],
    storage: 'Keep the pack closed in a cool, dry place away from direct sunlight.',
    tags: ['kahwa', 'tea', 'sugar-free'],
    keywords: ['kahwa', 'sugar free kahwa', 'kashmiri tea', 'green tea', 'saffron tea', 'kehwa'],
    copyNeedsApproval: true,
    heroAlt: 'AL-JOOZ Kashmiri Shahi Kahwa Sugar Free — product photography coming soon',
    packNoun: 'Shahi Kahwa Sugar Free pack',
  },

  // ===== Spices ============================================================
  {
    slug: 'hing-asafoetida',
    name: 'Hing (Asafoetida)',
    subtitle: 'A pinch changes the dish',
    categoryId: 'spices',
    shortDescription:
      'Pure asafoetida with a strong aroma, for tempering dals, curries and vegetables.',
    description: [
      'Enhance the aroma and taste of your dishes with AL-JOOZ Heing (Hing), a pure and natural asafoetida carefully sourced and processed to retain its strong flavour and traditional essence. Known for its powerful aroma and digestive benefits, this hing adds depth, balance, and authenticity to everyday Indian cooking.',
      'Widely used in dals, curries, vegetables, and tempering, AL-JOOZ Heing requires only a pinch to transform your food with rich flavour and unmistakable fragrance. Free from artificial colours and additives.',
    ],
    highlights: [
      'Pure asafoetida (heing / hing)',
      'Strong aroma and authentic flavour',
      'Enhances the taste of dals, sabzi and curries',
      'Traditionally known for digestive benefits',
      'No artificial colours or chemicals',
    ],
    origin: 'Carefully sourced and processed in India.',
    howToUse: [
      'Add a pinch of hing during tempering (tadka)',
      'Ideal for dal, sambhar, rajma, chana and vegetables',
      'Enhances aroma and balances flavours instantly',
    ],
    storage:
      'Keep tightly closed in a cool, dry place. Hing is strongly aromatic — store it away from other spices so it does not scent them.',
    tags: ['spice', 'tadka'],
    keywords: ['hing', 'heing', 'asafoetida', 'spice', 'tadka', 'masala'],
    heroAlt: 'A container of AL-JOOZ Hing asafoetida beside whole spices',
    packNoun: 'Hing container',
  },
  {
    slug: 'masala-tikki',
    name: 'Masala Tikki',
    subtitle: 'A balanced blend for snacks and chaat',
    categoryId: 'spices',
    shortDescription:
      'A spice blend ground from hand-selected whole spices, for tikkis, chaats, curries and kebabs.',
    description: [
      'Bring bold aroma and authentic flavour to your dishes with AL-JOOZ Masala Tikki, a carefully balanced premium spice blend made from hand-selected whole spices. Crafted using traditional grinding methods, this masala delivers rich colour, deep taste, and fragrance in every pinch.',
      'Suited to snacks, chaats, curries, kebabs, and tikkis, AL-JOOZ Masala Tikki works in both home-style and restaurant-style cooking. Free from artificial colours and fillers.',
    ],
    highlights: [
      'Made from premium whole spices',
      'No artificial colours or additives',
      'Balanced heat and aroma',
      'Ideal for tikkis, chaats, curries and snacks',
      'Traditionally ground for authentic taste',
    ],
    origin: 'Ground from carefully sourced whole spices.',
    howToUse: [
      'Season vegetable or paneer tikkis',
      'Add flavour to cutlets, kebabs and patties',
      'Sprinkle over chaat, fries and snacks',
      'Enhance gravies and stir-fried dishes',
    ],
    storage: 'Store in a cool, dry place with the lid closed. Use a dry spoon to keep it free-flowing.',
    tags: ['spice', 'blend'],
    keywords: ['masala', 'tikki', 'spice blend', 'chaat', 'kebab', 'curry'],
    heroAlt: 'A pack of AL-JOOZ Masala Tikki spice blend with whole spices around it',
    packNoun: 'Masala Tikki pack',
  },

  {
    slug: 'kashmiri-whole-chilli',
    name: 'Kashmiri Whole Chilli',
    subtitle: 'Deep colour, gentle heat',
    categoryId: 'spices',
    shortDescription:
      'Whole dried Kashmiri chillies — the ones cooks reach for when they want colour in a dish rather than heat.',
    description: [
      'AL-JOOZ Kashmiri Whole Chilli is the chilli that gives rogan josh its colour. Grown in the valley and dried whole, it is prized across Indian kitchens for exactly one reason: it lends a deep, clear red without the heat that a chilli of that colour would normally bring.',
      'Left whole, the chillies keep their oils far longer than any ground powder. Soak a few and grind them into a paste, or drop them straight into hot oil at the start of a dish.',
      'Sun-dried and packed whole, with nothing added to brighten the colour.',
    ],
    highlights: [
      'Grown and dried in Kashmir',
      'Deep red colour with mild heat',
      'Whole pods keep their aroma longer than powder',
      'No added colour',
      'The traditional chilli for rogan josh',
    ],
    origin: 'Grown and sun-dried in Kashmir.',
    howToUse: [
      'Soak in warm water and grind to a paste for curries',
      'Temper whole in hot oil at the start of cooking',
      'Grind fresh, a few at a time, for the best aroma',
      'Remove the seeds if you want the colour with even less heat',
    ],
    storage: 'Keep in an airtight container in a cool, dry place away from sunlight.',
    tags: ['spices', 'chilli'],
    keywords: ['kashmiri chilli', 'whole chilli', 'dried red chilli', 'lal mirch', 'degi mirch'],
    copyNeedsApproval: true,
    heroAlt: 'AL-JOOZ Kashmiri Whole Chilli — product photography coming soon',
    packNoun: 'Kashmiri Whole Chilli pack',
  },

  {
    slug: 'kashmiri-chilli-powder',
    name: 'Kashmiri Chilli Powder',
    subtitle: 'Ground from whole Kashmiri chillies',
    categoryId: 'spices',
    shortDescription:
      'Kashmiri chillies ground in small batches — a bright red powder that colours a dish without making it hot.',
    description: [
      'AL-JOOZ Kashmiri Chilli Powder is made from the same whole chillies we sell, ground in small batches so the oils are still in the powder when it reaches your kitchen. It gives the vivid red that Kashmiri cooking is known for, with a heat most people find gentle.',
      'Because it colours so strongly, a little goes further than an ordinary chilli powder. It is what makes rogan josh, tabak maaz and most Kashmiri gravies look the way they do.',
      'Nothing is coloured, bulked or extended. What is in the pack is chilli.',
    ],
    highlights: [
      'Ground from whole Kashmiri chillies',
      'Bright red colour, mild heat',
      'Ground in small batches',
      'No colouring, bulking or extenders',
      'A little colours a great deal',
    ],
    origin: 'Grown, dried and ground in Kashmir.',
    howToUse: [
      'Add to gravies and marinades for colour and mild heat',
      'Stir into hot oil briefly — it burns quickly',
      'Use in place of ordinary chilli powder where you want colour without heat',
    ],
    storage: 'Keep in an airtight container in a cool, dry place away from sunlight.',
    tags: ['spices', 'chilli'],
    keywords: ['kashmiri chilli powder', 'lal mirch powder', 'degi mirch', 'red chilli powder'],
    copyNeedsApproval: true,
    heroAlt: 'AL-JOOZ Kashmiri Chilli Powder — product photography coming soon',
    packNoun: 'Kashmiri Chilli Powder pack',
  },

  // ===== Pulses & Grains ===================================================
  {
    slug: 'kashmiri-rajma',
    name: 'Kashmiri Rajma',
    subtitle: 'Small beans, thin skins, short season',
    categoryId: 'pulses-grains',
    shortDescription:
      'The small, thin-skinned red kidney bean grown in Kashmir — softer when cooked and far better at taking on flavour.',
    description: [
      'AL-JOOZ Kashmiri Rajma is not the large kidney bean sold everywhere else. Grown through a short mountain season, the Kashmiri bean is noticeably smaller, with a thinner skin and a softer interior.',
      'That difference shows in the pot. It cooks down creamier, breaks more readily into the gravy, and takes on far more of what it is cooked in — which is why anyone who has eaten rajma in the valley tends to go looking for these beans afterwards.',
      'Hand-sorted and packed whole. Nothing polished, nothing coated.',
    ],
    highlights: [
      'The small Kashmiri variety, not the common large bean',
      'Thin-skinned and quick to soften',
      'Cooks creamier and absorbs more flavour',
      'Hand-sorted',
      'Unpolished and uncoated',
    ],
    origin: 'Grown in the Kashmir valley.',
    howToUse: [
      'Soak overnight, or for at least eight hours',
      'Discard the soaking water and cook in fresh water',
      'Pressure cook until the beans give completely under a spoon',
      'Traditionally served with rice as rajma chawal',
    ],
    storage: 'Keep in an airtight container in a cool, dry place.',
    tags: ['pulses', 'staples'],
    keywords: ['rajma', 'kashmiri rajma', 'kidney beans', 'pulses', 'rajma chawal', 'lal rajma'],
    copyNeedsApproval: true,
    heroAlt: 'AL-JOOZ Kashmiri Rajma — product photography coming soon',
    packNoun: 'Kashmiri Rajma pack',
  },

  // ===== Traditional Foods =================================================
  {
    slug: 'gulkand',
    name: 'Gulkand',
    subtitle: 'Rose petals, cured slowly',
    categoryId: 'traditional-foods',
    shortDescription:
      'A traditional rose petal preserve, naturally processed with no artificial colours or preservatives.',
    description: [
      'Indulge in the timeless sweetness of AL-JOOZ Gulkand, a traditional delicacy crafted from carefully selected rose petals and naturally processed to preserve its rich aroma, deep colour, and authentic taste. Prepared using age-old methods, our gulkand offers a balance of flavour and wellness in every spoon.',
      'Known for its cooling properties, AL-JOOZ Gulkand suits daily consumption, especially during warmer months. It is free from artificial colours, flavours, and preservatives.',
    ],
    highlights: [
      'Made from premium-quality rose petals',
      'Naturally cooling and refreshing',
      'Rich texture with authentic floral sweetness',
      'Traditionally prepared, no artificial additives',
      'Good with milk, desserts, paan, or on its own',
    ],
    origin: 'Prepared from selected rose petals using traditional methods.',
    howToUse: [
      'With cold milk or falooda',
      'As a topping for desserts and ice creams',
      'In paan or herbal drinks',
      'Directly, one spoon daily',
    ],
    storage:
      'Keep the jar closed in a cool, dry place and always use a clean, dry spoon. Refrigerate after opening in hot weather.',
    tags: ['bestseller', 'rose', 'traditional'],
    keywords: ['gulkand', 'rose', 'rose petal', 'preserve', 'paan', 'sweet'],
    bestseller: true,
    heroAlt: 'A jar of AL-JOOZ Gulkand rose petal preserve with fresh rose petals',
    packNoun: 'Gulkand jar',
  },

  // ===== Natural Oils ======================================================
  {
    slug: 'almond-oil',
    name: 'Almond Oil',
    subtitle: 'Extracted from Kashmiri badam',
    categoryId: 'natural-oils',
    shortDescription:
      'Pure almond oil extracted from Kashmiri badam, light in texture with a mild aroma.',
    description: [
      'Nourish your skin, hair, and body with AL-JOOZ Almond Oil, carefully extracted from premium Kashmiri badam (almonds) to retain its natural nutrients, light texture, and mild aroma. Known for its moisturising and strengthening properties, this pure almond oil is a trusted choice for daily personal care and wellness routines.',
      'Rich in Vitamin E, essential fatty acids, and antioxidants, AL-JOOZ Almond Oil helps soften skin, strengthen hair, reduce dryness, and enhance natural glow. Gentle and fast-absorbing, it suits all skin types, including sensitive skin and baby care.',
    ],
    highlights: [
      'Pure almond oil',
      'Extracted from Kashmiri badam',
      'Rich in Vitamin E and nutrients',
      'Nourishes skin and scalp',
      'Improves softness, shine and glow',
      'No additives, chemicals or preservatives',
    ],
    origin: 'Extracted from Kashmiri almonds.',
    howToUse: [
      'Skin: massage a few drops daily for soft, hydrated skin',
      'Hair: apply to scalp and hair to strengthen roots and add shine',
      'Massage: warm slightly and use for body massage',
      'Baby care: gentle enough for baby massage (patch test recommended)',
    ],
    storage:
      'Keep the bottle closed in a cool, dark place. Avoid direct sunlight, which shortens the life of any cold-pressed oil.',
    tags: ['bestseller', 'oil', 'skincare'],
    keywords: ['almond oil', 'badam oil', 'badam rogan', 'oil', 'hair oil', 'massage'],
    bestseller: true,
    heroAlt: 'A bottle of AL-JOOZ Almond Oil beside whole almonds',
    packNoun: 'Almond Oil bottle',
  },
  {
    slug: 'apricot-oil',
    name: 'Apricot Oil (Kadwa)',
    subtitle: 'Pressed from Kashmiri apricot kernels',
    categoryId: 'natural-oils',
    shortDescription:
      'Apricot kernel oil extracted using traditional methods — lightweight, fast-absorbing, non-greasy.',
    description: [
      'Experience the natural goodness of the Himalayas with AL-JOOZ Apricot Oil (Kadwa), extracted from Kashmiri apricot kernels using traditional methods to retain its nutrients, aroma, and golden purity. Known for its lightweight texture and nourishing properties, this oil suits skin care, hair care, and wellness use.',
      'Rich in Vitamin E, essential fatty acids, and antioxidants, AL-JOOZ Apricot Oil helps moisturise dry skin, improve skin elasticity, and strengthen hair from root to tip. Gentle and non-greasy, it absorbs quickly, making it suitable for all skin types, including sensitive skin.',
    ],
    highlights: [
      'Pure Kashmiri apricot oil (Kadwa)',
      'Rich in Vitamin E and antioxidants',
      'Nourishes skin and hair',
      'Helps improve glow and softness',
      'Lightweight, fast-absorbing and non-greasy',
      'No additives, chemicals or preservatives',
    ],
    origin: 'Extracted from Kashmiri apricot kernels.',
    howToUse: [
      'Skin: apply a few drops and massage gently',
      'Hair: massage into scalp and hair for nourishment and shine',
      'Massage: warm slightly for a relaxing body massage',
      'Baby care: gentle enough for baby massage (patch test recommended)',
    ],
    storage: 'Keep the bottle closed in a cool, dark place, away from direct sunlight.',
    tags: ['oil', 'skincare'],
    keywords: ['apricot oil', 'kadwa', 'khubani', 'oil', 'skin', 'kernel'],
    heroAlt: 'A bottle of AL-JOOZ Apricot Oil with dried apricots and kernels',
    packNoun: 'Apricot Oil bottle',
  },
  {
    slug: 'walnut-oil',
    name: 'Walnut Oil',
    subtitle: 'Cold-extracted from Kashmiri walnuts',
    categoryId: 'natural-oils',
    shortDescription:
      'Walnut oil extracted from Kashmiri walnuts — light, nutty, for the kitchen and for the skin.',
    description: [
      'Discover the goodness of nature with AL-JOOZ Walnut Oil, extracted exclusively from premium Kashmiri walnuts to preserve their nutrients, natural aroma, and golden colour. Carefully processed using traditional methods, this pure walnut oil is made for both culinary and wellness use.',
      'Naturally rich in omega fatty acids, antioxidants, and vitamins, AL-JOOZ Walnut Oil supports heart health, nourishes skin, and strengthens hair. Its light texture and nutty aroma make it well suited to salads, finishing dishes, massage, and daily self-care.',
    ],
    highlights: [
      'Pure walnut oil',
      'Extracted only from Kashmiri walnuts',
      'Rich in omega-3 and antioxidants',
      'Nourishes skin and strengthens hair',
      'Suitable for salads, cooking and wellness use',
      'No additives, chemicals or preservatives',
    ],
    origin: 'Extracted from Kashmiri walnuts.',
    howToUse: [
      'Culinary: use in salads, dressings and light cooking',
      'Hair: massage into the scalp for nourishment',
      'Skin: apply gently for moisturised skin',
      'Massage: warm slightly for a relaxing body massage',
    ],
    storage:
      'Keep the bottle closed in a cool, dark place. Walnut oil is delicate — refrigerate after opening if you use it in the kitchen.',
    tags: ['oil', 'culinary'],
    keywords: ['walnut', 'walnut oil', 'akhrot', 'akhrot oil', 'oil', 'omega', 'salad', 'cooking'],
    heroAlt: 'A bottle of AL-JOOZ Walnut Oil beside shelled walnuts',
    packNoun: 'Walnut Oil bottle',
  },
  {
    slug: 'lavender-oil',
    name: 'Lavender Oil',
    subtitle: 'For aromatherapy and calm',
    categoryId: 'natural-oils',
    shortDescription:
      'Pure lavender oil with a clean floral scent, for aromatherapy, skin and hair.',
    description: [
      'Experience calm, clarity, and natural wellness with AL-JOOZ Lavender Oil, crafted from carefully selected lavender flowers and gently extracted to preserve its soothing aroma and properties. Known for its relaxing and balancing effects, this pure lavender oil suits aromatherapy, skincare, hair care, and everyday self-care rituals.',
      'Free from artificial fragrances, additives, and chemicals, AL-JOOZ Lavender Oil delivers authentic floral notes with a clean, long-lasting scent that promotes relaxation, stress relief, and restful sleep.',
    ],
    highlights: [
      'Pure lavender oil',
      'No additives, no synthetic fragrance',
      'Promotes relaxation and stress relief',
      'Supports better sleep and a calm mood',
      'Suits skin, hair and aromatherapy',
    ],
    origin: 'Extracted from carefully selected lavender flowers.',
    howToUse: [
      'Aromatherapy: add a few drops to a diffuser',
      'Massage: dilute with a carrier oil and massage gently',
      'Skincare: mix with cream or oil for soothing care',
      'Hair care: add a few drops to hair oil for the scalp',
    ],
    storage:
      'Keep tightly closed in a cool, dark place. Essential oils are best kept out of direct sunlight and away from heat.',
    tags: ['oil', 'aromatherapy'],
    keywords: ['lavender', 'lavender oil', 'essential oil', 'aromatherapy', 'sleep', 'calm'],
    heroAlt: 'A bottle of AL-JOOZ Lavender Oil with lavender flowers',
    packNoun: 'Lavender Oil bottle',
  },

  // ===== Wellness ==========================================================
  {
    slug: 'himalayan-shilajit',
    name: 'Pure Himalayan Shilajit',
    subtitle: 'Resin form',
    categoryId: 'wellness',
    shortDescription:
      'Himalayan shilajit resin, sourced from high-altitude rock and purified without fillers.',
    description: [
      'Experience the power of the Himalayas with AL-JOOZ Pure Himalayan Shilajit, sourced from high-altitude mountain rocks and carefully purified to preserve its natural potency. Our shilajit resin is a time-tested Ayurvedic preparation, used for centuries in traditions concerned with strength, stamina, and vitality.',
      'Harvested from the Himalayan ranges, this natural shilajit resin is rich in fulvic acid, humic minerals, and trace elements.',
    ],
    highlights: [
      'Pure Himalayan shilajit in resin form',
      'Rich source of fulvic acid and essential minerals',
      'Traditionally used to support energy, stamina and endurance',
      'No additives, fillers or chemicals',
      'Ethically sourced from Kashmir and Himalayan regions',
    ],
    origin: 'Sourced from high-altitude rock in Kashmir and the wider Himalayan region.',
    howToUse: [
      'Take a pea-sized amount of resin',
      'Dissolve it in warm water, milk or herbal tea',
      'Consume once daily, or as advised by a healthcare professional',
    ],
    storage:
      'Keep the jar closed at room temperature. Resin softens in warmth and firms in cold — both are normal. Use a clean, dry spoon.',
    tags: ['bestseller', 'wellness', 'ayurveda'],
    keywords: ['shilajit', 'salajeet', 'resin', 'fulvic', 'himalayan', 'wellness'],
    bestseller: true,
    heroAlt: 'A jar of AL-JOOZ Pure Himalayan Shilajit resin',
    packNoun: 'Himalayan Shilajit jar',
  },

  // ===== Beauty & Care =====================================================
  {
    slug: 'kashmiri-saffron-cream',
    name: 'Kashmiri Saffron Cream',
    subtitle: 'Brightening and anti-wrinkle formula',
    categoryId: 'beauty-care',
    shortDescription:
      'A lightweight face cream enriched with pure Kashmiri saffron, for daily morning and night use.',
    description: [
      'Unveil naturally radiant skin with AL-JOOZ Kashmiri Saffron Cream, a skincare formula enriched with pure Kashmiri saffron. Known for centuries for its skin-enhancing properties, saffron helps improve complexion, reduce signs of ageing, and restore natural glow.',
      'This rich yet lightweight cream nourishes the skin, helping to reduce the appearance of wrinkles, fine lines, and dullness while promoting a brighter, smoother, more even tone. Suited to daily use, it absorbs easily without greasiness and works for all skin types.',
    ],
    highlights: [
      'Enriched with pure Kashmiri saffron',
      'Helps brighten and even skin tone',
      'Reduces the appearance of wrinkles and fine lines',
      'Moisturises and nourishes',
      'Gentle, non-greasy formula',
      'Suitable for all skin types',
    ],
    origin: 'Formulated with saffron from Kashmir, India.',
    howToUse: [
      'Cleanse your face thoroughly',
      'Take a small amount of cream',
      'Massage onto face and neck in circular motions',
      'Use daily, morning and night',
    ],
    storage: 'Close the lid after use and keep away from direct sunlight and heat.',
    tags: ['skincare', 'saffron'],
    keywords: ['saffron cream', 'face cream', 'skincare', 'anti-wrinkle', 'brightening', 'kesar'],
    featured: true,
    heroAlt: 'A jar of AL-JOOZ Kashmiri Saffron Cream with saffron strands',
    packNoun: 'Kashmiri Saffron Cream jar',
  },
  {
    slug: 'saffron-face-wash',
    name: 'Saffron Face Wash',
    subtitle: 'With saffron and Vitamin C',
    categoryId: 'beauty-care',
    shortDescription:
      'A gentle daily cleanser with pure Kashmiri saffron and Vitamin C, for all skin types.',
    description: [
      'Reveal brighter, healthier-looking skin with AL-JOOZ Saffron Face Wash, a gentle yet effective cleanser enriched with pure Kashmiri saffron and Vitamin C. Formulated to cleanse deeply without stripping moisture, this face wash helps remove dirt, excess oil, and impurities while enhancing your skin’s natural glow.',
      'Saffron, known for its brightening and antioxidant properties, works alongside Vitamin C to promote an even-toned, radiant complexion. Suitable for all skin types, it leaves skin feeling fresh and smooth after every wash.',
    ],
    highlights: [
      'Enriched with pure Kashmiri saffron',
      'Infused with Vitamin C',
      'Helps brighten and even skin tone',
      'Cleanses gently without dryness',
      'Suitable for all skin types',
      'Product of Kashmir, India',
    ],
    origin: 'Product of Kashmir, India.',
    howToUse: [
      'Wet your face with water',
      'Take a small amount of face wash',
      'Massage in circular motions',
      'Rinse thoroughly and pat dry — use twice daily',
    ],
    storage: 'Keep the cap closed and store away from direct sunlight.',
    tags: ['skincare', 'saffron'],
    keywords: ['face wash', 'saffron', 'cleanser', 'vitamin c', 'skincare', 'kesar'],
    heroAlt:
      'A bottle of AL-JOOZ Saffron Face Wash on a Kashmiri carpet with saffron flowers and strands',
    packNoun: 'Saffron Face Wash bottle',
  },
  {
    slug: 'rose-water',
    name: 'Rose Water',
    subtitle: 'Hydration mist and toner',
    categoryId: 'beauty-care',
    shortDescription:
      'An alcohol-free rose water mist made from selected rose petals — toner, mist and makeup refresher.',
    description: [
      'Refresh, hydrate, and rejuvenate your skin with AL-JOOZ Rose Water, a gentle and aromatic hydration mist made from carefully selected rose petals. Known for its soothing and toning properties, this rose water helps calm the skin, restore moisture balance, and leave your face feeling fresh through the day.',
      'Lightweight and naturally fragrant, AL-JOOZ Rose Water suits daily skincare routines. It works as a facial mist, toner, makeup refresher, or natural hydrator, and is suitable for all skin types including sensitive skin.',
    ],
    highlights: [
      'Hydrates and refreshes instantly',
      'Made from natural rose extracts',
      'Helps soothe, tone and revive dull skin',
      'Gentle and alcohol-free',
      'Works as toner, mist and makeup refresher',
      'Suitable for all skin types',
    ],
    origin: 'Made from carefully selected rose petals.',
    howToUse: [
      'Facial mist: spray directly onto the face for instant freshness',
      'Toner: apply after cleansing',
      'Makeup: use before or after makeup',
      'Daily refresh: use any time for hydration and a cooling effect',
    ],
    storage: 'Keep the bottle closed in a cool place away from sunlight. Refrigerating it makes the mist more cooling.',
    tags: ['skincare', 'rose'],
    keywords: ['rose water', 'gulab jal', 'toner', 'mist', 'skincare', 'rose'],
    heroAlt: 'AL-JOOZ Rose Water — product photography coming soon',
    packNoun: 'Rose Water bottle',
  },

  // ===== Fragrance =========================================================
  {
    slug: 'royal-sabaya',
    name: 'Royal Sabaya',
    subtitle: 'Concentrated attar-style perfume oil',
    categoryId: 'fragrance',
    shortDescription:
      'A warm, deep oriental fragrance in concentrated perfume-oil form. A small amount goes a long way.',
    description: [
      'Experience elegance, depth, and timeless luxury with AL-JOOZ Royal Sabaya, a rich and captivating premium fragrance crafted for those who appreciate royal sophistication. Inspired by classic Middle Eastern perfumery and blended with modern refinement, Royal Sabaya delivers a warm, long-lasting aroma.',
      'Formulated using high-quality aromatic oils, this fragrance opens with a smooth, inviting note and settles into a deep base that lingers through the day. Suited to special occasions, evening wear, and daily luxury.',
      'Type: warm, rich and oriental. Longevity: long-lasting. Application: a small amount goes a long way.',
    ],
    highlights: [
      'Premium concentrated fragrance',
      'Rich, deep and long-lasting',
      'Attar-style perfume oil',
      'Unisex',
      'Suited to evening wear and special occasions',
      'An elegant choice for gifting',
    ],
    origin: 'Blended in the classic Middle Eastern attar tradition.',
    howToUse: [
      'Apply a small amount to pulse points — wrists, behind the ears, or the neck',
      'Reapply sparingly; the oil is concentrated',
    ],
    storage: 'Keep the bottle upright and closed, away from heat and direct sunlight.',
    tags: ['fragrance', 'attar', 'gifting'],
    keywords: ['perfume', 'attar', 'fragrance', 'sabaya', 'oud', 'oriental', 'itr'],
    featured: true,
    heroAlt: 'A bottle of AL-JOOZ Royal Sabaya concentrated perfume oil',
    packNoun: 'Royal Sabaya bottle',
  },
];

type ManifestImage = {
  src: string;
  srcAvif: string;
  width: number;
  height: number;
  blurDataURL: string;
};

const imageManifest = manifest as Record<string, ManifestImage[]>;

/**
 * Seven products have no usable photography and render a typographic
 * placeholder that is visibly a placeholder, replaced by simply adding the
 * real photos to the source folder and re-running the image pipeline:
 *
 *   - Rose Water, whose source folder holds duplicated Saffron Face Wash images
 *   - Acacia Honey, Saffron Honey, Kahwa Sugar Free, Kashmiri Whole Chilli,
 *     Kashmiri Chilli Powder and Kashmiri Rajma, which the 2026-08-27 price
 *     list added to the range before any photography was supplied
 */
const PLACEHOLDER_IMAGE: Omit<ProductImage, 'alt'> = {
  src: '/products/placeholder.svg',
  width: 1000,
  height: 1250,
  blurDataURL:
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjUiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjUiIGZpbGw9IiNlZmVhZTAiLz48L3N2Zz4=',
  isPlaceholder: true,
};

function viewLabel(index: number, total: number): string {
  if (index === 0) return 'front of pack';
  if (index === total - 1 && total > 2) return 'back of pack';
  // Number the details where there is more than one, so no two photographs of
  // the same pack are announced identically.
  const details = total > 2 ? total - 2 : total - 1;
  return details > 1 ? `detail view ${index}` : 'detail view';
}

function imagesFor(seed: ProductSeed): ProductImage[] {
  const entries = imageManifest[seed.slug];
  if (!entries || entries.length === 0) {
    return [{ ...PLACEHOLDER_IMAGE, alt: seed.heroAlt }];
  }
  return entries.map((image, index) => ({
    src: image.src,
    srcAvif: image.srcAvif,
    width: image.width,
    height: image.height,
    blurDataURL: image.blurDataURL,
    alt: index === 0 ? seed.heroAlt : `AL-JOOZ ${seed.packNoun}, ${viewLabel(index, entries.length)}`,
  }));
}

export const products: Product[] = seeds.map((seed, index) => ({
  id: seed.slug,
  slug: seed.slug,
  name: seed.name,
  subtitle: seed.subtitle,
  categoryId: seed.categoryId,
  shortDescription: seed.shortDescription,
  description: seed.description,
  highlights: seed.highlights,
  origin: seed.origin,
  howToUse: seed.howToUse,
  storage: seed.storage,
  images: imagesFor(seed),
  variants: variantsByProduct[seed.slug] ?? [],
  tags: seed.tags,
  keywords: seed.keywords,
  featured: seed.featured ?? false,
  bestseller: seed.bestseller ?? false,
  copyNeedsApproval: seed.copyNeedsApproval ?? false,
  // Stable, ordered dates so "newest" sorting is deterministic across builds.
  createdAt: new Date(Date.UTC(2026, 0, 1 + index)).toISOString(),
}));
