'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from '@/lib/db';
import { deliverEmails, retryEmails } from '@/lib/email/outbox';
import { canSendEmail } from '@/lib/email/send';
import { requestCode, SESSION_DAYS, signIn, signOut } from '@/lib/orders/auth';
import { isTestMode } from '@/lib/orders/config';
import { requireAdmin, SESSION_COOKIE } from '@/lib/orders/session';
import {
  clearAttention,
  getOrder,
  markPacked,
  markShipped,
  recordRefund,
  setStock,
  undoPacked,
  type StepResult,
} from '@/lib/orders/store';

const text = (form: FormData, name: string, max = 200) =>
  String(form.get(name) ?? '')
    .trim()
    .slice(0, max);

export interface SignInState {
  step: 'email' | 'code';
  email: string;
  error?: string;
  shownCode?: string;
}

export async function signInAction(state: SignInState, form: FormData): Promise<SignInState> {
  const db = getDb();
  if (!db) return state;

  const intent = text(form, 'intent');
  if (intent === 'restart') return { step: 'email', email: state.email };

  if (intent === 'email') {
    const email = text(form, 'email', 254);
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return { step: 'email', email, error: 'Enter an email address.' };
    }
    const { shownCode } = await requestCode(db, email);
    if (!shownCode && isTestMode() && !canSendEmail()) {
      // Waiting for an email that cannot come would be a dead end. Only a
      // private trial copy says this much about who may sign in.
      return {
        step: 'email',
        email,
        error:
          'No code for this address. It must be in ORDER_ADMIN_EMAILS, and can have 5 codes in 15 minutes.',
      };
    }
    return { step: 'code', email, shownCode };
  }

  const token = await signIn(db, state.email, text(form, 'code', 20));
  if (!token) {
    return { ...state, error: 'That code is wrong or has expired. Check it, or ask for a new one.' };
  }
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    // Lax, so the link in a new-order email opens the order.
    sameSite: 'lax',
    path: '/orders',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  redirect('/orders');
}

export async function signOutAction() {
  const db = await requireAdmin();
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await signOut(db, token);
  jar.delete({ name: SESSION_COOKIE, path: '/orders' });
  redirect('/orders');
}

export interface FormState {
  error?: string;
  done?: string;
}

/** The buttons on one order. */
export async function orderAction(_: FormState, form: FormData): Promise<FormState> {
  const db = await requireAdmin();
  const number = text(form, 'number', 30);
  const order = await getOrder(db, 'number', number);
  if (!order) return { error: 'This order is no longer here.' };

  let result: StepResult = { ok: true };
  switch (text(form, 'intent')) {
    case 'pack':
      result = await markPacked(db, number);
      break;
    case 'unpack':
      result = await undoPacked(db, number);
      break;
    case 'ship': {
      const courier = text(form, 'courier', 60);
      const trackingNumber = text(form, 'tracking', 60);
      if (!courier || !trackingNumber) {
        return { error: 'Enter the courier and the tracking number. The customer is emailed both.' };
      }
      result = await markShipped(db, number, { courier, trackingNumber });
      break;
    }
    case 'settled':
      await clearAttention(db, number);
      break;
    case 'retry-emails':
      await retryEmails(db, order.id);
      break;
    case 'test-refund':
      if (isTestMode() && order.payment_id?.startsWith('testpay_') && order.provider_order_id) {
        await recordRefund(db, {
          providerOrderId: order.provider_order_id,
          paymentId: order.payment_id,
          refundedTotal: order.total,
        });
      }
      break;
  }

  await deliverEmails(db, order.id);
  revalidatePath('/orders', 'layout');
  return result.ok ? {} : { error: result.error };
}

export async function stockAction(_: FormState, form: FormData): Promise<FormState> {
  const db = await requireAdmin();
  const typed = text(form, 'count', 10);
  const count = Number(typed);
  if (!/^\d+$/.test(typed) || count > 100_000) return { error: 'Enter a whole number.' };

  const saved = await setStock(db, text(form, 'variant'), count, Number(form.get('seen')));
  revalidatePath('/orders', 'layout');
  return saved
    ? { done: 'Saved' }
    : { error: 'An order changed this count while the page was open. Check it and save again.' };
}
