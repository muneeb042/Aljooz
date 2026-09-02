import { MINIMUM_ORDER_VALUE, DELIVERY_CHARGE } from '@/content/pricing';
import { IS_DEMO_STORE, IS_PRELAUNCH } from '@/lib/seo/site';
import { formatINR } from '@/lib/utils/format';

/**
 * Site-wide notice carrying the two terms a customer needs before they start
 * filling a cart — the order minimum and the delivery charge — so neither is a
 * surprise sprung at checkout.
 *
 * It also carries whatever is not yet real. Placeholder content is the louder
 * problem and takes precedence; failing that, a store whose checkout cannot
 * charge anyone says so here rather than letting a visitor fill a cart and find
 * out only at the end.
 */
export function AnnouncementBar() {
  return (
    // A landmark, not a bare div: it sits above the header and outside every
    // other region, so without one its text is unreachable by landmark
    // navigation and axe reports the content as orphaned.
    <aside
      aria-label="Store notice"
      className="bg-ink px-5 py-2 text-center text-[0.7rem] tracking-[0.08em] text-paper/80"
    >
      Minimum order {formatINR(MINIMUM_ORDER_VALUE)} · {formatINR(DELIVERY_CHARGE)} delivery across
      India
      {IS_DEMO_STORE
        ? ' · Demo store — contact details are still placeholders'
        : IS_PRELAUNCH
          ? ' · Opening soon — orders cannot be paid for yet'
          : null}
    </aside>
  );
}
