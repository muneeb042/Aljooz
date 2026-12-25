-- Saved orders. Amounts are whole rupees, times are UTC.
-- Safe to run again: it creates only what is missing.

create table if not exists stock (
  variant_id text primary key,
  on_hand integer not null check (on_hand >= 0),
  -- Empty until someone types a real count on the orders page.
  counted_at timestamptz
);

create sequence if not exists order_number_seq start 1001;

create table if not exists orders (
  id bigint generated always as identity primary key,
  number text not null unique default 'AJ-' || nextval('order_number_seq'),
  -- The unguessable part of the customer's own order page.
  token text not null unique,
  idempotency_key text unique,
  mode text not null check (mode in ('test', 'live')),
  status text not null default 'awaiting'
    check (status in ('awaiting', 'paid', 'packed', 'shipped', 'refunded')),
  full_name text not null,
  phone text not null,
  email text not null,
  address1 text not null,
  address2 text,
  city text not null,
  state text not null,
  pincode text not null,
  notes text,
  payment_method text not null,
  subtotal integer not null,
  discount integer not null,
  shipping integer not null,
  total integer not null check (total > 0),
  provider_order_id text unique,
  payment_id text unique,
  refunded_amount integer not null default 0,
  courier text,
  tracking_number text,
  -- Paid, but the stock had gone. Packing or a refund clears it.
  stock_short boolean not null default false,
  -- Whether this order's packs have been taken out of `stock`.
  stock_taken boolean not null default false,
  -- Something only a person can settle, in words for the orders page.
  attention text,
  hold_expires_at timestamptz not null,
  created_at timestamptz not null,
  payment_failed_at timestamptz,
  paid_at timestamptz,
  packed_at timestamptz,
  shipped_at timestamptz,
  refunded_at timestamptz
);

create index if not exists orders_status_created on orders (status, created_at desc);
create index if not exists orders_holds on orders (hold_expires_at) where status = 'awaiting';

create table if not exists order_lines (
  order_id bigint not null references orders (id) on delete cascade,
  variant_id text not null,
  product_id text not null,
  name text not null,
  label text not null,
  unit_price integer not null,
  quantity integer not null check (quantity > 0),
  line_total integer not null,
  primary key (order_id, variant_id)
);

create index if not exists order_lines_variant on order_lines (variant_id);

-- Emails are written down in the same step as the change they announce, then
-- sent, so a mail service that is down delays an email and never loses one.
create table if not exists emails (
  id bigint generated always as identity primary key,
  order_id bigint not null references orders (id) on delete cascade,
  kind text not null
    check (kind in ('customer_paid', 'shop_paid', 'customer_shipped', 'customer_refunded')),
  -- One email of each kind; refunds also by amount, since a second part-refund is news.
  dedupe text not null,
  amount integer,
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed')),
  attempts integer not null default 0,
  claimed_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (order_id, dedupe)
);

create index if not exists emails_unsent on emails (status) where status <> 'sent';

create table if not exists login_codes (
  id bigint generated always as identity primary key,
  email text not null,
  code_hash text not null,
  attempts integer not null default 0,
  used boolean not null default false,
  created_at timestamptz not null,
  expires_at timestamptz not null
);

create index if not exists login_codes_email on login_codes (email, created_at desc);

create table if not exists admin_sessions (
  token_hash text primary key,
  email text not null,
  expires_at timestamptz not null
);
