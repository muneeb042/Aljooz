/** The ground each category's products stand on, everywhere they appear. */
const TONES: Record<string, string> = {
  'dry-fruits': 'bg-pistachio',
  saffron: 'bg-lilac',
  honey: 'bg-apricot',
  'tea-kahwa': 'bg-rose',
  spices: 'bg-tomato',
  'pulses-grains': 'bg-sky',
  'traditional-foods': 'bg-pistachio',
  'natural-oils': 'bg-sky',
  wellness: 'bg-apricot',
  'beauty-care': 'bg-rose',
  fragrance: 'bg-lilac',
};

export const toneFor = (categoryId: string) => TONES[categoryId] ?? 'bg-paper-deep';
