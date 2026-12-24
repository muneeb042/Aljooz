/* ---------------------------------------------------------------------------
 * Stock photography credits.
 *
 * Seven products have no AL-JOOZ photography. Rather than leave them on a
 * typographic placeholder, each shows a freely-licensed photograph of the
 * ingredient — sourced from Wikimedia Commons, cropped to the catalogue's 2:3
 * portrait or cut out, and stored in `assets/stock/<slug>`.
 *
 * These are NOT pictures of the AL-JOOZ pack, and the site says so: the alt
 * text says it, the product gallery captions it, and /credits lists every one
 * with its author, licence, source and changes. To replace one, put the real
 * photographs in assets/studio/<slug>, delete the row here and run
 * `npm run images`.
 *
 * Licence obligations, discharged on /credits:
 *   - CC0 / public domain — no attribution required; credited anyway.
 *   - CC BY — author, licence and source must be named.
 *   - CC BY-SA — same, and because every image here is edited, the result is
 *     an adaptation and carries the same share-alike licence as its original.
 * ------------------------------------------------------------------------- */

export interface ImageCredit {
  /** Product slug. Must match a file at `assets/stock/<slug>`. */
  slug: string;
  /** Describes the photograph itself, never the pack it stands in for. */
  alt: string;
  /** Commons file page title. */
  title: string;
  author: string;
  licence: string;
  /** Deed URL. Empty for public-domain works, which have no deed. */
  licenceUrl: string;
  source: string;
  /** What was done to it. CC BY and CC BY-SA ask for changes to be stated. */
  changes: string;
}

export const imageCredits: ImageCredit[] = [
  {
    slug: 'acacia-honey',
    alt: 'Jars of clear golden honey. A photograph of the ingredient, not the AL-JOOZ pack',
    title: 'Honey miele.jpg',
    author: 'Marcobeltrametti',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Honey_miele.jpg',
    changes: 'Cropped, and its colour made a little stronger',
  },
  {
    slug: 'saffron-honey',
    alt: 'An open clip-top jar of golden honey. A photograph of the ingredient, not the AL-JOOZ pack',
    title: 'Runny hunny.jpg',
    author: 'Scott Bauer, USDA ARS',
    licence: 'Public domain',
    licenceUrl: '',
    source: 'https://commons.wikimedia.org/wiki/File:Runny_hunny.jpg',
    changes: 'Background removed',
  },
  {
    slug: 'kashmiri-shahi-kahwa-sugar-free',
    alt: 'A glass cup of pale golden kahwa. A photograph of the drink, not the AL-JOOZ pack',
    title: 'Kashmiri Kahwa 2.jpg',
    author: 'Sayantan Sarkar',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Kashmiri_Kahwa_2.jpg',
    changes: 'Background removed',
  },
  {
    slug: 'kashmiri-whole-chilli',
    alt: 'A pile of dried whole red chillies. A photograph of the ingredient, not the AL-JOOZ pack',
    title: 'A aesthetic chilly.JPG',
    author: 'Thamizhpparithi Maari',
    licence: 'CC BY-SA 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    source: 'https://commons.wikimedia.org/wiki/File:A_aesthetic_chilly.JPG',
    changes: 'Cropped, and its colour made a little stronger',
  },
  {
    slug: 'kashmiri-chilli-powder',
    alt: 'A heap of deep red chilli powder beside dried whole chillies. A photograph of the ingredient, not the AL-JOOZ pack',
    title: 'Byadgi chili powder.jpg',
    author: 'GI tagged products',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Byadgi_chili_powder.jpg',
    changes: 'Cropped, and its colour made a little stronger',
  },
  {
    slug: 'kashmiri-rajma',
    alt: 'Dark red kidney beans. A photograph of the ingredient, not the AL-JOOZ pack',
    title: 'Red kidney beans.jpg',
    author: 'Fumikas Sagisavas',
    licence: 'CC0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Red_kidney_beans.jpg',
    changes: 'Cropped, and its colour made a little stronger',
  },
  {
    slug: 'rose-water',
    alt: 'Deep red rose petals scattered on a white ground. A photograph of the ingredient, not the AL-JOOZ pack',
    title: 'Red Rose Petals (4386388455).jpg',
    author: 'THOR',
    licence: 'CC BY 2.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Red_Rose_Petals_(4386388455).jpg',
    changes: 'Cropped, and its colour made a little stronger',
  },
];

/** Credit for one product, or undefined where AL-JOOZ's own photography exists. */
export const creditBySlug = new Map(imageCredits.map((credit) => [credit.slug, credit]));
