import type { Category } from '@/lib/commerce/types';

/** Food first (`kitchen`), then everything that is not food (`more`). */
export const categories: Category[] = [
  {
    id: 'dry-fruits',
    slug: 'dry-fruits',
    name: 'Dry Fruits',
    tagline: 'Walnuts and almonds',
    description: 'Hand-shelled walnuts and unpolished Mamra almonds.',
    group: 'kitchen',
    order: 1,
  },
  {
    id: 'saffron',
    slug: 'saffron',
    name: 'Saffron',
    tagline: 'Whole Kashmiri kesar',
    description: 'Whole red threads, picked by hand and never powdered.',
    group: 'kitchen',
    order: 2,
  },
  {
    id: 'honey',
    slug: 'honey',
    name: 'Honey',
    tagline: 'Raw honey from Kashmir',
    description: 'Dark forest honey, light acacia honey and honey with saffron.',
    group: 'kitchen',
    order: 3,
  },
  {
    id: 'tea-kahwa',
    slug: 'tea-kahwa',
    name: 'Tea & Kahwa',
    tagline: 'Kashmiri green tea',
    description: 'Green tea with whole spices and saffron. Sweetened or sugar free.',
    group: 'kitchen',
    order: 4,
  },
  {
    id: 'spices',
    slug: 'spices',
    name: 'Spices',
    tagline: 'Chilli, hing and masala',
    description: 'Kashmiri chilli gives a deep red colour with little heat.',
    group: 'kitchen',
    order: 5,
  },
  {
    id: 'pulses-grains',
    slug: 'pulses-grains',
    name: 'Pulses & Grains',
    tagline: 'Kashmiri rajma',
    description: 'Small mountain rajma that cooks soft.',
    group: 'kitchen',
    order: 6,
  },
  {
    id: 'traditional-foods',
    slug: 'traditional-foods',
    name: 'Traditional Foods',
    tagline: 'Gulkand',
    description: 'Rose petals preserved slowly in honey.',
    group: 'kitchen',
    order: 7,
  },
  {
    id: 'natural-oils',
    slug: 'natural-oils',
    name: 'Natural Oils',
    tagline: 'Almond, walnut, apricot, lavender',
    description: 'Oils for skin, hair and the kitchen.',
    group: 'more',
    order: 8,
  },
  {
    id: 'wellness',
    slug: 'wellness',
    name: 'Wellness',
    tagline: 'Himalayan shilajit',
    description: 'Shilajit resin from the high Himalaya.',
    group: 'more',
    order: 9,
  },
  {
    id: 'beauty-care',
    slug: 'beauty-care',
    name: 'Beauty & Care',
    tagline: 'Saffron and rose skincare',
    description: 'Face wash, cream and rose water.',
    group: 'more',
    order: 10,
  },
  {
    id: 'fragrance',
    slug: 'fragrance',
    name: 'Fragrance',
    tagline: 'Perfume oil',
    description: 'A concentrated perfume oil, worn a drop at a time.',
    group: 'more',
    order: 11,
  },
];

export const kitchenCategories = categories.filter((c) => c.group === 'kitchen');
export const moreCategories = categories.filter((c) => c.group === 'more');

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}
