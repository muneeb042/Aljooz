import type { Product, ProductImage } from '@/lib/commerce/types';
import { variantsByProduct } from './pricing';
import manifest from './image-manifest.json';
import { creditBySlug } from './image-credits';

/* ---------------------------------------------------------------------------
 * The AL-JOOZ catalogue.
 *
 * Copy is kept to what helps someone choose: what it is, how to use it, what is
 * in it and what to watch out for. It makes no health claims, including the
 * ones some back labels print.
 *
 * `ingredients`, `nutrition` and `warning` come off the packs where a label
 * photograph shows them. Where none does (Hing, Saffron Cream, Rose Water,
 * Royal Sabaya) `ingredients` is left out rather than guessed; add it from the
 * real pack.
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
  /** As printed on the pack, or plainly what a one-ingredient product is. */
  ingredients?: string;
  allergens?: string;
  /** Anything a buyer must see before using it. Shown above the fold. */
  warning?: string;
  /** Per 100 g, as printed on the pack. */
  nutrition?: { label: string; value: string }[];
  tags: string[];
  keywords: string[];
  featured?: boolean;
  bestseller?: boolean;
  copyNeedsApproval?: boolean;
  /**
   * One line per photograph in assets/studio/<slug>, in order. Absent for a
   * product shown by an ingredient photograph, whose alt text is its credit's.
   */
  imageAlts?: string[];
}

const seeds: ProductSeed[] = [
  // ===== Dry Fruits ========================================================
  {
    slug: 'kashmiri-walnut-kernels',
    name: 'Kashmiri Walnut Kernels',
    subtitle: 'Hand-shelled, naturally light',
    categoryId: 'dry-fruits',
    shortDescription: 'Walnut kernels from Kashmiri orchards, shelled by hand.',
    description: [
      'Light, crunchy kernels from orchards in Kashmir. They are shelled by hand and never bleached, so the colour varies a little from one pack to the next.',
    ],
    highlights: [
      'Shelled by hand',
      'No bleaching or whitening',
      'No preservatives',
    ],
    origin: 'Sourced directly from walnut orchards in Kashmir, India.',
    howToUse: [
      'Eat as they are',
      'Add to salads, desserts, smoothies and cereals',
      'Use in baking and gravies',
    ],
    storage:
      'Keep cool, dry and out of the sun. Once opened, use an airtight container. The fridge keeps them fresh for longest.',
    ingredients: 'Walnut kernels.',
    allergens: 'Contains walnuts (tree nuts).',
    tags: ['bestseller', 'nuts', 'omega-3'],
    keywords: ['अखरोट', 'walnut', 'walnuts', 'kernels', 'akhrot', 'dry fruit', 'nuts'],
    featured: true,
    bestseller: true,
    imageAlts: [
      'AL-JOOZ Kashmiri Walnut Kernels in a clear resealable pack, beside loose kernels and whole walnuts',
      'The walnut kernels pack from the side',
    ],
  },
  {
    slug: 'kashmiri-mamra-badam',
    name: 'Kashmiri Mamra Badam',
    subtitle: 'Unpolished Mamra almonds',
    categoryId: 'dry-fruits',
    shortDescription: 'Unpolished Mamra almonds from Kashmir, picked by hand.',
    description: [
      'Mamra is a smaller, more irregular almond than the common kind, with a fuller taste. These are picked by hand and left unpolished.',
    ],
    highlights: [
      'Mamra variety',
      'Picked by hand',
      'No polishing or preservatives',
    ],
    origin: 'Grown in the valleys of Kashmir, India.',
    howToUse: [
      'Soak a few overnight and eat them in the morning',
      'Add to milk, desserts or cereal',
      'Eat as they are',
    ],
    storage:
      'Store in a cool, dry place in an airtight container. Keep away from moisture and strong odours.',
    ingredients: 'Almonds.',
    allergens: 'Contains almonds (tree nuts).',
    tags: ['bestseller', 'nuts', 'mamra'],
    keywords: ['बादाम', 'ममरा बादाम', 'almond', 'almonds', 'badam', 'mamra', 'dry fruit', 'nuts'],
    featured: true,
    bestseller: true,
    imageAlts: [
      'AL-JOOZ Kashmiri Mamra Badam in a clear resealable pack, beside a bowl of almonds',
    ],
  },

  // ===== Saffron ===========================================================
  {
    slug: 'kashmiri-saffron',
    name: 'Kashmiri Saffron',
    subtitle: 'Whole strands, hand-harvested kesar',
    categoryId: 'saffron',
    shortDescription: 'Whole Kashmiri saffron threads in an airtight jar.',
    description: [
      'Deep red threads, picked by hand and packed whole, so you can check the colour and smell for yourself.',
    ],
    highlights: [
      'Whole threads, never powder',
      'No yellow or white parts',
      'No added colour',
    ],
    origin: 'Hand-harvested from saffron fields in Kashmir, India.',
    howToUse: [
      'Soak 2–3 strands in warm milk or water before use',
      'Add to kahwa, kheer, rice and curries',
    ],
    storage:
      'Keep in the airtight container it arrives in, away from light, heat and moisture. Stored properly, saffron holds its colour and aroma for a long time.',
    ingredients: 'Saffron.',
    tags: ['bestseller', 'kesar', 'premium'],
    keywords: ['केसर', 'saffron', 'kesar', 'zafran', 'kashmiri saffron', 'spice'],
    featured: true,
    bestseller: true,
    imageAlts: [
      'An open jar of AL-JOOZ Kashmiri Saffron full of red threads, with its black labelled lid beside it',
      'The saffron jar from above, sealed, with a white label',
      'Five sealed saffron jars, one showing the back label',
    ],
  },

  // ===== Honey =============================================================
  {
    slug: 'black-forest-honey-500g',
    name: 'Black Forest Honey',
    subtitle: 'Dark, thick and raw',
    categoryId: 'honey',
    shortDescription: 'Raw Kashmiri honey: thick, dark and unpasteurised.',
    description: [
      'A dark honey with a deeper, less floral taste. It is raw, so it may set in cold weather. Stand the jar in warm water to loosen it.',
    ],
    highlights: [
      'Raw and unpasteurised',
      'Thick and dark',
      'Nothing added',
    ],
    origin: 'Harvested from Kashmir’s blossoms.',
    howToUse: [
      'Stir into warm water, tea or kahwa',
      'Spoon over yoghurt, porridge or fruit',
      'Use in place of sugar in dressings and marinades',
    ],
    storage: 'Store at room temperature with the lid closed. Do not refrigerate.',
    ingredients: 'Honey.',
    warning: 'Not suitable for children under one year.',
    tags: ['honey', 'raw'],
    keywords: ['शहद', 'honey', 'black forest honey', 'raw honey', 'shahad', 'kashmiri honey'],
    featured: true,
    bestseller: true,
    imageAlts: [
      'A 500 g jar of AL-JOOZ Black Forest Honey with a honey dipper and spoon',
      'Back label of the Black Forest Honey jar',
    ],
  },
  {
    slug: 'acacia-honey',
    name: 'Acacia Honey',
    subtitle: 'Pale, mild and slow to set',
    categoryId: 'honey',
    shortDescription: 'A light, mild honey from acacia blossom.',
    description: [
      'Pale gold and gently floral. Acacia honey stays liquid longer than most, and it sweetens tea or yoghurt without taking over.',
    ],
    highlights: [
      'Raw and unheated',
      'Mild taste',
      'Stays pourable',
    ],
    origin: 'Gathered from acacia blossom in Kashmir.',
    howToUse: [
      'Stir into tea or warm water',
      'Spoon over yoghurt, porridge or fruit',
      'Use in dressings and marinades',
    ],
    storage: 'Keep the jar closed at room temperature, away from direct sunlight. Do not refrigerate.',
    ingredients: 'Honey.',
    warning: 'Not suitable for children under one year.',
    tags: ['honey', 'raw'],
    keywords: ['शहद', 'acacia honey', 'raw honey', 'kashmiri honey', 'mild honey', 'natural sweetener'],
  },

  {
    slug: 'saffron-honey',
    name: 'Saffron Honey',
    subtitle: 'Raw honey infused with Kashmiri saffron',
    categoryId: 'honey',
    shortDescription: 'Raw Kashmiri honey infused with saffron threads.',
    description: [
      'Raw honey left to stand with Kashmiri saffron until it takes on the colour and smell of the threads.',
    ],
    highlights: [
      'Raw honey and Kashmiri saffron',
      'No added colour or flavouring',
      'Good for gifting',
    ],
    origin: 'Kashmiri honey infused with saffron from the fields of Pampore.',
    howToUse: [
      'Stir into warm milk or kahwa',
      'Spoon over desserts, kheer or fruit',
      'Take a spoonful on its own',
    ],
    storage: 'Keep the jar closed at room temperature, away from direct sunlight. Do not refrigerate.',
    ingredients: 'Honey, saffron.',
    warning: 'Not suitable for children under one year.',
    tags: ['honey', 'saffron', 'gifting'],
    keywords: ['शहद', 'केसर शहद', 'saffron honey', 'kesar honey', 'raw honey', 'kashmiri saffron', 'infused honey'],
  },

  // ===== Tea & Kahwa =======================================================
  {
    slug: 'kashmiri-shahi-kahwa',
    name: 'Kashmiri Shahi Kahwa',
    subtitle: 'Instant kahwa with saffron, sweetened',
    categoryId: 'tea-kahwa',
    shortDescription: 'A sweetened instant kahwa mix with green tea, spices and saffron.',
    description: [
      'Kashmir’s spiced green tea as an instant mix. It is already sweetened. If you want none, choose the sugar-free kahwa.',
    ],
    highlights: [
      'Instant, made in the cup',
      'Makes about 40 cups, according to the tin',
      'No artificial flavours or colours',
    ],
    origin: 'Product of Kashmir, India.',
    howToUse: [
      'Add 1 teaspoon to a cup of hot water',
      'Stir and leave for 2–3 minutes',
      'Taste before adding any sugar, as the mix is already sweet',
    ],
    storage:
      'Keep the tin closed in a cool, dry place away from sunlight and strong smells. Use a dry spoon each time.',
    ingredients: 'Green tea, cinnamon, ginger, cloves, black pepper, saffron, rose petals, licorice, “Benthami” (as printed on the tin) and sugar.',
    warning: 'Contains sugar.',
    nutrition: [
      { label: 'Energy', value: '392 kcal' },
      { label: 'Carbohydrate', value: '92 g' },
      { label: 'Protein', value: '1 g' },
      { label: 'Total fat', value: '0 g' },
      { label: 'Vitamin C', value: '5.02 mg' },
    ],
    tags: ['bestseller', 'kahwa', 'saffron'],
    keywords: ['कहवा', 'kahwa', 'kehwa', 'kahva', 'tea', 'green tea', 'saffron tea', 'shahi'],
    featured: true,
    bestseller: true,
    imageAlts: [
      'The black AL-JOOZ Kashmiri Shahi Kahwa tin',
      'Side of the kahwa tin with ingredients and nutrition',
      'Back of the kahwa tin with weight, price and dates',
    ],
  },

  {
    slug: 'kashmiri-shahi-kahwa-sugar-free',
    name: 'Kashmiri Shahi Kahwa — Sugar Free',
    subtitle: 'The same kahwa, no sugar added',
    categoryId: 'tea-kahwa',
    shortDescription: 'Kahwa with green tea, whole spices, almond and saffron. No sugar added.',
    description: [
      'For anyone who sweetens their own cup, or does not sweeten it at all. The spice and saffron come through more clearly.',
    ],
    highlights: [
      'No sugar added',
      'Green tea, whole spices, almond and saffron',
      'Made in a cup',
    ],
    origin: 'Blended in Kashmir from the valley\u2019s own spices and saffron.',
    howToUse: [
      'Add a teaspoon to a cup of hot water',
      'Let it stand for three to four minutes',
      'Sweeten with honey if you want it sweet',
      'Best without milk',
    ],
    storage: 'Keep the pack closed in a cool, dry place away from direct sunlight.',
    ingredients: 'Green tea, whole spices, almond, saffron.',
    allergens: 'Contains almonds (tree nuts).',
    tags: ['kahwa', 'tea', 'sugar-free'],
    keywords: ['कहवा', 'kahwa', 'sugar free kahwa', 'kashmiri tea', 'green tea', 'saffron tea', 'kehwa'],
  },

  // ===== Spices ============================================================
  {
    slug: 'hing-asafoetida',
    name: 'Hing (Asafoetida)',
    subtitle: 'Strong, for tempering',
    categoryId: 'spices',
    shortDescription: 'Strong asafoetida for tempering dals, curries and vegetables.',
    description: [
      'A pinch in hot oil is enough for a whole pot of dal or sabzi.',
    ],
    highlights: [
      'Strong aroma',
      'A pinch is enough',
      'No artificial colours',
    ],
    origin: 'Carefully sourced and processed in India.',
    howToUse: [
      'Add a pinch to hot oil or ghee at the start of cooking',
      'Use with dal, sambhar, rajma, chana and vegetables',
    ],
    storage:
      'Keep tightly closed in a cool, dry place. Hing is strongly aromatic — store it away from other spices so it does not scent them.',
    tags: ['spice', 'tadka'],
    keywords: ['हींग', 'hing', 'heing', 'asafoetida', 'spice', 'tadka', 'masala'],
    imageAlts: [
      'A yellow-lidded jar of AL-JOOZ Hing',
      'Back label of the hing jar',
    ],
  },
  {
    slug: 'masala-tikki',
    name: 'Masala Tikki',
    subtitle: 'Kashmiri chilli and spice masala',
    categoryId: 'spices',
    shortDescription: 'A cooking masala of Kashmiri chilli, garlic, onion and spices.',
    description: [
      'A ready masala for gravies and curries. Loosen it with a little oil or water, then add it while the dish is boiling.',
    ],
    highlights: [
      'Kashmiri chilli, garlic, onion and turmeric',
      'Mixes into a paste with oil or water',
      'For curries and gravies',
    ],
    origin: 'Packed at Chadoora, Budgam.',
    howToUse: [
      'Mix 2 spoonfuls into 20 ml of cooking oil or water to make a thin paste',
      'Add the paste to the dish while it is boiling',
    ],
    storage: 'Store in a cool, dry place with the lid closed. Use a dry spoon to keep it free-flowing.',
    ingredients: 'Kashmiri chilli powder, garlic paste, onion paste, salt, edible oil, turmeric powder, coriander and other spices. Contains permitted Class II preservatives.',
    tags: ['spice', 'blend'],
    keywords: ['मसाला', 'masala', 'tikki', 'spice blend', 'chaat', 'kebab', 'curry'],
    imageAlts: [
      'A 200 g tub of AL-JOOZ Masala Tikki',
      'Side of the Masala Tikki tub with nutrition and ingredients',
      'Back of the Masala Tikki tub with weight and dates',
    ],
  },

  {
    slug: 'kashmiri-whole-chilli',
    name: 'Kashmiri Whole Chilli',
    subtitle: 'Deep colour, gentle heat',
    categoryId: 'spices',
    shortDescription: 'Whole dried Kashmiri chillies, for colour more than heat.',
    description: [
      'The chilli that gives rogan josh its colour. Kept whole, it holds its aroma longer than powder does.',
    ],
    highlights: [
      'Deep red, mild heat',
      'Dried whole',
      'No added colour',
    ],
    origin: 'Grown and sun-dried in Kashmir.',
    howToUse: [
      'Soak in warm water and grind to a paste',
      'Fry whole in hot oil at the start of cooking',
      'Remove the seeds for even less heat',
    ],
    storage: 'Keep in an airtight container in a cool, dry place away from sunlight.',
    ingredients: 'Dried red chillies.',
    tags: ['spices', 'chilli'],
    keywords: ['लाल मिर्च', 'kashmiri chilli', 'whole chilli', 'dried red chilli', 'lal mirch', 'degi mirch'],
  },

  {
    slug: 'kashmiri-chilli-powder',
    name: 'Kashmiri Chilli Powder',
    subtitle: 'Ground from whole Kashmiri chillies',
    categoryId: 'spices',
    shortDescription: 'Bright red Kashmiri chilli powder that colours a dish without making it hot.',
    description: [
      'Made by grinding whole Kashmiri chillies in small batches. It gives a strong red colour with gentle heat.',
    ],
    highlights: [
      'Bright red, mild heat',
      'Ground in small batches',
      'No added colour or fillers',
    ],
    origin: 'Grown, dried and ground in Kashmir.',
    howToUse: [
      'Add to gravies and marinades',
      'Stir into hot oil only briefly, as it burns quickly',
    ],
    storage: 'Keep in an airtight container in a cool, dry place away from sunlight.',
    ingredients: 'Kashmiri chilli.',
    tags: ['spices', 'chilli'],
    keywords: ['लाल मिर्च', 'kashmiri chilli powder', 'lal mirch powder', 'degi mirch', 'red chilli powder'],
  },

  // ===== Pulses & Grains ===================================================
  {
    slug: 'kashmiri-rajma',
    name: 'Kashmiri Rajma',
    subtitle: 'Small, thin-skinned red beans',
    categoryId: 'pulses-grains',
    shortDescription: 'Small Kashmiri kidney beans that cook soft and creamy.',
    description: [
      'Smaller than the common rajma, with a thinner skin. They cook down creamier and take on more of the gravy.',
    ],
    highlights: [
      'Small Kashmiri variety',
      'Sorted by hand',
      'Unpolished',
    ],
    origin: 'Grown in the Kashmir valley.',
    howToUse: [
      'Soak for at least eight hours, then throw the water away',
      'Cook in fresh water until completely soft',
      'Serve with rice',
    ],
    storage: 'Keep in an airtight container in a cool, dry place.',
    ingredients: 'Red kidney beans.',
    warning: 'Boil well before eating. Undercooked kidney beans can make you ill.',
    tags: ['pulses', 'staples'],
    keywords: ['राजमा', 'rajma', 'kashmiri rajma', 'kidney beans', 'pulses', 'rajma chawal', 'lal rajma'],
  },

  // ===== Traditional Foods =================================================
  {
    slug: 'gulkand',
    name: 'Gulkand',
    subtitle: 'Rose petals and honey',
    categoryId: 'traditional-foods',
    shortDescription: 'A traditional rose petal preserve made with honey.',
    description: [
      'Rose petals cured slowly into a soft, sweet preserve. Good in cold milk, in paan or on its own.',
    ],
    highlights: [
      'Rose petals and honey',
      'No artificial colours',
      'No preservatives',
    ],
    origin: 'Prepared from selected rose petals using traditional methods.',
    howToUse: [
      'Stir into cold milk or falooda',
      'Spoon over desserts and ice cream',
      'Use in paan',
    ],
    storage:
      'Keep the jar closed in a cool, dry place and always use a clean, dry spoon. Refrigerate after opening in hot weather.',
    ingredients: 'Rose petals and honey.',
    warning: 'Contains honey. Not suitable for children under one year.',
    tags: ['bestseller', 'rose', 'traditional'],
    keywords: ['गुलकंद', 'gulkand', 'rose', 'rose petal', 'preserve', 'paan', 'sweet'],
    bestseller: true,
    imageAlts: [
      'A red-lidded jar of AL-JOOZ Gulkand',
      'Side of the gulkand jar with ingredients and nutrition',
      'Back label of the gulkand jar',
    ],
  },

  // ===== Natural Oils ======================================================
  {
    slug: 'almond-oil',
    name: 'Almond Oil',
    subtitle: 'For skin and hair',
    categoryId: 'natural-oils',
    shortDescription: 'Light almond oil for skin and hair.',
    description: [
      'A light oil with a mild smell, pressed from Kashmiri almonds. Use it on skin, on hair or for massage.',
    ],
    highlights: [
      'From Kashmiri almonds',
      'Light and mild',
      'No additives or preservatives',
    ],
    origin: 'Extracted from Kashmiri almonds.',
    howToUse: [
      'Skin: massage in a few drops',
      'Hair: work into the scalp and lengths',
      'Try a little on a small patch of skin first',
    ],
    storage:
      'Keep the bottle closed in a cool, dark place. Avoid direct sunlight, which shortens the life of any cold-pressed oil.',
    ingredients: 'Almond oil.',
    allergens: 'Made from almonds (tree nuts).',
    tags: ['bestseller', 'oil', 'skincare'],
    keywords: ['बादाम तेल', 'almond oil', 'badam oil', 'badam rogan', 'oil', 'hair oil', 'massage'],
    bestseller: true,
    imageAlts: [
      'A gold-capped bottle of AL-JOOZ Almond Oil',
    ],
  },
  {
    slug: 'apricot-oil',
    name: 'Apricot Oil (Kadwa)',
    subtitle: 'From Kashmiri apricot kernels',
    categoryId: 'natural-oils',
    shortDescription: 'Light apricot kernel oil for skin and hair.',
    description: [
      'A light, quickly absorbed oil pressed from Kashmiri apricot kernels.',
    ],
    highlights: [
      'From Kashmiri apricot kernels',
      'Light and not greasy',
      'No additives or preservatives',
    ],
    origin: 'Extracted from Kashmiri apricot kernels.',
    howToUse: [
      'Skin: massage in a few drops',
      'Hair: work into the scalp and lengths',
      'Try a little on a small patch of skin first',
    ],
    storage: 'Keep the bottle closed in a cool, dark place, away from direct sunlight.',
    ingredients: 'Apricot kernel oil.',
    tags: ['oil', 'skincare'],
    keywords: ['apricot oil', 'kadwa', 'khubani', 'oil', 'skin', 'kernel'],
    imageAlts: [
      'A bottle of AL-JOOZ Apricot Oil',
    ],
  },
  {
    slug: 'walnut-oil',
    name: 'Walnut Oil',
    subtitle: 'From Kashmiri walnuts',
    categoryId: 'natural-oils',
    shortDescription: 'Nutty walnut oil for the kitchen and for skin.',
    description: [
      'A light oil with a clear walnut taste. Best on salads and finished dishes, and also used on skin and hair.',
    ],
    highlights: [
      'Only from Kashmiri walnuts',
      'Nutty taste',
      'No additives or preservatives',
    ],
    origin: 'Extracted from Kashmiri walnuts.',
    howToUse: [
      'Dress salads or finish cooked dishes',
      'Use for light cooking only',
      'Massage a little into skin or scalp',
    ],
    storage:
      'Keep the bottle closed in a cool, dark place. Walnut oil is delicate — refrigerate after opening if you use it in the kitchen.',
    ingredients: 'Walnut oil.',
    allergens: 'Made from walnuts (tree nuts).',
    tags: ['oil', 'culinary'],
    keywords: ['अखरोट तेल', 'walnut', 'walnut oil', 'akhrot', 'akhrot oil', 'oil', 'omega', 'salad', 'cooking'],
    imageAlts: [
      'A bottle of AL-JOOZ Walnut Oil beside whole and open walnuts',
    ],
  },
  {
    slug: 'lavender-oil',
    name: 'Lavender Oil',
    subtitle: 'Clean floral scent',
    categoryId: 'natural-oils',
    shortDescription: 'Lavender oil with a clean floral scent, for diffusers and massage.',
    description: [
      'Lavender oil with nothing synthetic added. Use a few drops in a diffuser, or dilute it before it touches skin.',
    ],
    highlights: [
      'No synthetic fragrance',
      'For diffusers and massage',
      'Pump bottle',
    ],
    origin: 'Extracted from carefully selected lavender flowers.',
    howToUse: [
      'Add a few drops to a diffuser',
      'Mix with a carrier oil before massaging in',
    ],
    storage:
      'Keep tightly closed in a cool, dark place. Essential oils are best kept out of direct sunlight and away from heat.',
    ingredients: 'Lavender oil.',
    warning: 'Dilute before using on skin. Do not swallow.',
    tags: ['oil', 'aromatherapy'],
    keywords: ['lavender', 'lavender oil', 'essential oil', 'aromatherapy', 'sleep', 'calm'],
    imageAlts: [
      'A pump bottle of AL-JOOZ Lavender Oil',
      'Back label of the lavender oil bottle',
    ],
  },

  // ===== Wellness ==========================================================
  {
    slug: 'himalayan-shilajit',
    name: 'Himalayan Shilajit',
    subtitle: 'Resin form',
    categoryId: 'wellness',
    shortDescription: 'Himalayan shilajit resin with no fillers.',
    description: [
      'A dark mineral resin from high Himalayan rock, long used in Ayurveda. It softens in warmth and firms up in the cold.',
    ],
    highlights: [
      'Resin form',
      'No fillers or additives',
      'Four sizes',
    ],
    origin: 'Sourced from high-altitude rock in Kashmir and the wider Himalayan region.',
    howToUse: [
      'Take a pea-sized amount',
      'Dissolve it in warm water or milk',
      'Use once a day, or as a health professional advises',
    ],
    storage:
      'Keep the jar closed at room temperature. Resin softens in warmth and firms in cold — both are normal. Use a clean, dry spoon.',
    ingredients: 'Shilajit resin.',
    warning: 'Talk to a doctor before use if you are pregnant, have a health condition or take medicine.',
    tags: ['bestseller', 'wellness', 'ayurveda'],
    keywords: ['शिलाजीत', 'shilajit', 'salajeet', 'resin', 'fulvic', 'himalayan', 'wellness'],
    bestseller: true,
    imageAlts: [
      'A jar of AL-JOOZ Pure Himalayan Shilajit standing on its open box',
      'The shilajit box, front',
      'The shilajit jar in its padded box, from above',
    ],
  },

  // ===== Beauty & Care =====================================================
  {
    slug: 'kashmiri-saffron-cream',
    name: 'Kashmiri Saffron Cream',
    subtitle: 'Face cream with saffron',
    categoryId: 'beauty-care',
    shortDescription: 'A light daily face cream with Kashmiri saffron.',
    description: [
      'A face cream with Kashmiri saffron. It is light, sinks in easily and does not feel greasy.',
    ],
    highlights: [
      'With Kashmiri saffron',
      'Light and not greasy',
      'For morning and night',
    ],
    origin: 'Formulated with saffron from Kashmir, India.',
    howToUse: [
      'Clean your face',
      'Massage a small amount onto face and neck',
      'Use morning and night',
    ],
    storage: 'Close the lid after use and keep away from direct sunlight and heat.',
    warning: 'For external use only. Try a little on a small patch of skin first.',
    tags: ['skincare', 'saffron'],
    keywords: ['saffron cream', 'face cream', 'skincare', 'anti-wrinkle', 'brightening', 'kesar'],
    featured: true,
    imageAlts: [
      'The gold lid of AL-JOOZ Kashmiri Saffron Cream, from above',
      'Front label of the saffron cream jar',
    ],
  },
  {
    slug: 'saffron-face-wash',
    name: 'Saffron Face Wash',
    subtitle: 'With saffron and vitamin C',
    categoryId: 'beauty-care',
    shortDescription: 'A daily face wash with Kashmiri saffron and vitamin C.',
    description: [
      'A pump-bottle face wash for everyday use. It removes dirt and extra oil without leaving skin tight.',
    ],
    highlights: [
      'With Kashmiri saffron',
      'With vitamin C',
      'For daily use',
    ],
    origin: 'Product of Kashmir, India.',
    howToUse: [
      'Wet your face',
      'Massage in a small amount',
      'Rinse well and pat dry',
    ],
    storage: 'Keep the cap closed and store away from direct sunlight.',
    ingredients: 'Saffron, aqua, EDTA sodium, salicylic acid, glycerine, lauryl sarcosinate, decyl glucoside, phenoxyethanol, acrylates/C10-30 alkyl acrylate crosspolymer, triethanolamine, aloe vera extract, ethyl ascorbic acid, hyaluronic acid, sodium benzoate, perfume.',
    warning: 'For external use only. Contains salicylic acid and perfume.',
    tags: ['skincare', 'saffron'],
    keywords: ['face wash', 'saffron', 'cleanser', 'vitamin c', 'skincare', 'kesar'],
    imageAlts: [
      'A pump bottle of AL-JOOZ Saffron Face Wash',
    ],
  },
  {
    slug: 'rose-water',
    name: 'Rose Water',
    subtitle: 'Face mist and toner',
    categoryId: 'beauty-care',
    shortDescription: 'An alcohol-free rose water for use as a mist or toner.',
    description: [
      'A light rose water for the face. Spray it on whenever you want to freshen up, or use it as a toner after washing.',
    ],
    highlights: [
      'Alcohol-free',
      'Mist or toner',
      'Light rose scent',
    ],
    origin: 'Made from carefully selected rose petals.',
    howToUse: [
      'Mist: spray onto the face',
      'Toner: apply after washing',
    ],
    storage: 'Keep the bottle closed in a cool place away from sunlight. Refrigerating it makes the mist more cooling.',
    warning: 'For external use only.',
    tags: ['skincare', 'rose'],
    keywords: ['गुलाब जल', 'rose water', 'gulab jal', 'toner', 'mist', 'skincare', 'rose'],
  },

  // ===== Fragrance =========================================================
  {
    slug: 'royal-sabaya',
    name: 'Royal Sabaya',
    subtitle: 'Concentrated perfume oil',
    categoryId: 'fragrance',
    shortDescription: 'A warm, deep perfume oil in the attar style.',
    description: [
      'A rich, long-lasting perfume oil inspired by Middle Eastern attars. One or two drops are enough.',
    ],
    highlights: [
      'Concentrated oil',
      'Unisex',
      'Good for gifting',
    ],
    origin: 'Blended in the classic Middle Eastern attar tradition.',
    howToUse: [
      'Dab a drop on wrists, neck or behind the ears',
    ],
    storage: 'Keep the bottle upright and closed, away from heat and direct sunlight.',
    warning: 'For external use only.',
    tags: ['fragrance', 'attar', 'gifting'],
    keywords: ['इत्र', 'perfume', 'attar', 'fragrance', 'sabaya', 'oud', 'oriental', 'itr'],
    featured: true,
    imageAlts: [
      'The AL-JOOZ Royal Sabaya box and its gold-capped bottle',
      'The Royal Sabaya perfume oil bottle',
      'Front of the Royal Sabaya box',
    ],
  },
];

type ManifestImage = {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
};

const imageManifest = manifest as Record<string, ManifestImage[]>;

/** Shown only if a product has neither pack nor ingredient photography. */
const PLACEHOLDER_IMAGE: Omit<ProductImage, 'alt'> = {
  src: '/products/placeholder.svg',
  width: 1000,
  height: 1250,
  blurDataURL:
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjUiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjUiIGZpbGw9IiNlZmVhZTAiLz48L3N2Zz4=',
  isPlaceholder: true,
};

function imagesFor(seed: ProductSeed): ProductImage[] {
  const entries = imageManifest[seed.slug];
  if (!entries || entries.length === 0) {
    return [{ ...PLACEHOLDER_IMAGE, alt: `${seed.name}, photograph to follow` }];
  }

  // An ingredient photograph describes itself, never a pack that is not in it.
  const credit = creditBySlug.get(seed.slug);

  return entries.map((image, index) => ({
    ...image,
    alt: credit?.alt ?? seed.imageAlts?.[index] ?? `${seed.name}, photograph ${index + 1}`,
    ...(credit ? { isStock: true } : {}),
  }));
}

export const products: Product[] = seeds.map((seed) => ({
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
  ingredients: seed.ingredients,
  allergens: seed.allergens,
  warning: seed.warning,
  nutrition: seed.nutrition,
  images: imagesFor(seed),
  variants: variantsByProduct[seed.slug] ?? [],
  tags: seed.tags,
  keywords: seed.keywords,
  featured: seed.featured ?? false,
  bestseller: seed.bestseller ?? false,
  copyNeedsApproval: seed.copyNeedsApproval ?? false,
}));
