import { IS_DEMO_PRICING } from '@/content/pricing';

/**
 * Site-wide notice. While the catalogue carries placeholder prices this states
 * so plainly rather than letting a visitor mistake them for a real price list.
 */
export function AnnouncementBar() {
  if (!IS_DEMO_PRICING) return null;

  return (
    // A landmark, not a bare div: it sits above the header and outside every
    // other region, so without one its text is unreachable by landmark
    // navigation and axe reports the content as orphaned.
    <aside
      aria-label="Store notice"
      className="bg-ink px-5 py-2 text-center text-[0.7rem] tracking-[0.08em] text-paper/80"
    >
      Demo store — prices shown are placeholders, not AL-JOOZ&apos;s real price list.
    </aside>
  );
}
