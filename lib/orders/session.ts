import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { getDb, type Db } from '@/lib/db';
import { sessionEmail } from './auth';

export const SESSION_COOKIE = 'aljooz_orders';

/** The signed-in person, or null. Where there is no database there is no page. */
export async function currentAdmin(): Promise<{ db: Db; email: string | null }> {
  const db = getDb();
  if (!db) notFound();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return { db, email: await sessionEmail(db, token) };
}

/** Every orders page but the first, and every button on them, starts here. */
export async function requireAdmin(): Promise<Db> {
  const { db, email } = await currentAdmin();
  if (!email) redirect('/orders');
  return db;
}
