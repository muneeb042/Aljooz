import Link from 'next/link';
import { signOutAction } from '@/app/orders/actions';
import { cn } from '@/lib/utils/cn';

export function OrdersNav({ current }: { current: 'orders' | 'stock' }) {
  const link = (href: string, label: string, active: boolean) => (
    <Link
      href={href}
      prefetch={false}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex h-11 items-center font-semibold text-ink underline-offset-4 hover:underline',
        active && 'underline decoration-2',
      )}
    >
      {label}
    </Link>
  );

  return (
    <nav aria-label="Orders" className="flex items-center gap-6 border-b border-line pb-2">
      {link('/orders', 'Orders', current === 'orders')}
      {link('/orders/stock', 'Stock', current === 'stock')}
      <form action={signOutAction} className="ml-auto">
        <button type="submit" className="h-11 text-muted underline-offset-4 hover:underline">
          Sign out
        </button>
      </form>
    </nav>
  );
}
