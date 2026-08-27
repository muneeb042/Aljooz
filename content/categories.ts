import type { Category } from '@/lib/commerce/types';

/**
 * The AL-JOOZ range divides into a food-first "kitchen" group that leads the
 * store, and a "more" group gathered under "More from Kashmir".
 */
export const categories: Category[] = [
  {
    id: 'dry-fruits',
    slug: 'dry-fruits',
    name: 'Dry Fruits',
    tagline: 'Walnuts and almonds from Himalayan orchards',
    description:
      'Kashmir grows its walnuts and almonds slowly, at altitude, through long cold winters. The kernels come out denser and higher in oil than nuts grown on the plains. Ours are hand-shelled, unpolished and left the colour nature made them.',
    group: 'kitchen',
    order: 1,
  },
  {
    id: 'saffron',
    slug: 'saffron',
    name: 'Saffron',
    tagline: 'Hand-harvested Kashmiri kesar',
    description:
      'Every autumn the saffron fields of Kashmir flower for a few short weeks, and every stigma is picked by hand at dawn. What reaches you is deep crimson, strongly aromatic, and packed whole rather than powdered.',
    group: 'kitchen',
    order: 2,
  },
  {
    id: 'honey',
    slug: 'honey',
    name: 'Honey',
    tagline: 'Raw honey from Kashmir’s blossoms',
    description:
      'Honey gathered from Kashmiri forest and orchard blossom — dark forest honey, pale acacia, and saffron-infused — filtered only enough to clear it and never heated into anonymity. Colour, thickness and flavour shift with the season, as raw honey should.',
    group: 'kitchen',
    order: 3,
  },
  {
    id: 'tea-kahwa',
    slug: 'tea-kahwa',
    name: 'Tea & Kahwa',
    tagline: 'The valley’s afternoon ritual',
    description:
      'Kahwa is what Kashmir pours for a guest: green tea warmed with whole spices and finished with saffron. Ours is blended to be made in a cup, not a samovar, without losing the character of the original, and comes sweetened or sugar-free.',
    group: 'kitchen',
    order: 4,
  },
  {
    id: 'spices',
    slug: 'spices',
    name: 'Spices',
    tagline: 'Ground for aroma, not for volume',
    description:
      'Whole spices, selected by hand and ground in small batches so the oils are still in them when they reach your kitchen. Kashmiri chilli is the one to know: it lends a deep red colour with far less heat than the chillies grown on the plains. Nothing is coloured, bulked or extended.',
    group: 'kitchen',
    order: 5,
  },
  {
    id: 'pulses-grains',
    slug: 'pulses-grains',
    name: 'Pulses & Grains',
    tagline: 'Slow-grown at altitude',
    description:
      'Kashmiri rajma is a different bean from the one sold on the plains — smaller, thinner-skinned, and grown through a short mountain season. It cooks softer and takes on far more of what it is cooked in.',
    group: 'kitchen',
    order: 6,
  },
  {
    id: 'traditional-foods',
    slug: 'traditional-foods',
    name: 'Traditional Foods',
    tagline: 'Recipes kept the long way round',
    description:
      'Preparations that take time and reward it — rose petals cured slowly into gulkand, made the way they have been made for generations rather than the way that is quickest.',
    group: 'kitchen',
    order: 7,
  },
  {
    id: 'natural-oils',
    slug: 'natural-oils',
    name: 'Natural Oils',
    tagline: 'Pressed from Kashmiri kernels',
    description:
      'Almond, walnut and apricot oils pressed from Kashmiri kernels, plus lavender distilled from flower. Nothing is blended in, and nothing is added to make them keep longer.',
    group: 'more',
    order: 8,
  },
  {
    id: 'wellness',
    slug: 'wellness',
    name: 'Wellness',
    tagline: 'From the high Himalaya',
    description:
      'A small, careful selection of traditional Himalayan preparations, purified and packed without fillers.',
    group: 'more',
    order: 9,
  },
  {
    id: 'beauty-care',
    slug: 'beauty-care',
    name: 'Beauty & Care',
    tagline: 'Saffron and rose, for the skin',
    description:
      'Kashmir has used saffron and rose on the skin for as long as it has used them in the kitchen. These are gentle everyday formulations built around both.',
    group: 'more',
    order: 10,
  },
  {
    id: 'fragrance',
    slug: 'fragrance',
    name: 'Fragrance',
    tagline: 'Concentrated attar',
    description:
      'A concentrated perfume oil in the attar tradition — warm, deep and worn a drop at a time.',
    group: 'more',
    order: 11,
  },
];

export const kitchenCategories = categories.filter((c) => c.group === 'kitchen');
export const moreCategories = categories.filter((c) => c.group === 'more');

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}
