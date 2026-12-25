import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { signInAction } from '@/app/orders/actions';
import { SignIn } from '@/components/orders/SignIn';

vi.mock('@/app/orders/actions', () => ({ signInAction: vi.fn() }));

async function ask() {
  render(<SignIn />);
  await userEvent.type(screen.getByLabelText(/Email/), 'seller@example.com');
  await userEvent.click(screen.getByRole('button', { name: 'Email me a code' }));
}

it('shows the code on a trial copy and does not promise an email', async () => {
  vi.mocked(signInAction).mockResolvedValue({
    step: 'code',
    email: 'seller@example.com',
    shownCode: '123456',
  });
  await ask();
  expect(await screen.findByText('123456')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('sends no emails');
  expect(screen.queryByText(/on its way/)).toBeNull();
});

it('says a code is on its way where emails are sent', async () => {
  vi.mocked(signInAction).mockResolvedValue({ step: 'code', email: 'seller@example.com' });
  await ask();
  expect(await screen.findByText(/on its way/)).toBeInTheDocument();
});
