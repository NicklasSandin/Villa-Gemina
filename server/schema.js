// Additive and idempotent schema; automatically installed once in the configured database.
export const schema = [
`CREATE TABLE IF NOT EXISTS vg_drop_quotes (
 id bigserial PRIMARY KEY, payload jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE TABLE IF NOT EXISTS vg_resources (
 id text PRIMARY KEY, name text NOT NULL, capacity integer NOT NULL CHECK(capacity BETWEEN 0 AND 10000)
)`,
`CREATE TABLE IF NOT EXISTS vg_services (
 id text PRIMARY KEY, name_en text NOT NULL, name_es text NOT NULL, name_sv text NOT NULL,
 price_cents integer NOT NULL CHECK(price_cents >= 0), unit text NOT NULL CHECK(unit IN ('package','night','person','family')),
 resource text NOT NULL REFERENCES vg_resources(id), max_guests integer NOT NULL CHECK(max_guests > 0),
 nights integer NOT NULL CHECK(nights >= 0), active boolean NOT NULL DEFAULT true
)`,
`CREATE TABLE IF NOT EXISTS vg_customers (
 id uuid PRIMARY KEY, email text UNIQUE NOT NULL, name text NOT NULL, phone text NOT NULL DEFAULT '',
 notes text NOT NULL DEFAULT '', language text NOT NULL DEFAULT 'en', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE TABLE IF NOT EXISTS vg_bookings (
 id uuid PRIMARY KEY, request_key uuid UNIQUE NOT NULL, ref text UNIQUE NOT NULL,
 customer_id uuid NOT NULL REFERENCES vg_customers(id), service_id text NOT NULL REFERENCES vg_services(id),
 resource text NOT NULL REFERENCES vg_resources(id), contact_name text NOT NULL, contact_email text NOT NULL, contact_phone text NOT NULL,
 start_date date NOT NULL, end_date date NOT NULL CHECK(end_date > start_date), guests integer NOT NULL CHECK(guests > 0),
 units integer NOT NULL CHECK(units > 0), price_cents integer NOT NULL CHECK(price_cents >= 0),
 total_cents integer NOT NULL CHECK(total_cents >= 0), note text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','declined','cancelled','completed')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE INDEX IF NOT EXISTS vg_booking_capacity_idx ON vg_bookings(resource, start_date, end_date, status)`,
`CREATE TABLE IF NOT EXISTS vg_products (
 id text PRIMARY KEY, name_en text NOT NULL, name_es text NOT NULL, name_sv text NOT NULL, category text NOT NULL,
 price_cents integer NOT NULL CHECK(price_cents >= 0), stock integer CHECK(stock IS NULL OR stock >= 0), active boolean NOT NULL DEFAULT true,
 updated_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE TABLE IF NOT EXISTS vg_orders (
 id uuid PRIMARY KEY, request_key uuid UNIQUE NOT NULL, ref text UNIQUE NOT NULL, customer_id uuid NOT NULL REFERENCES vg_customers(id),
 contact_name text NOT NULL, contact_email text NOT NULL, contact_phone text NOT NULL,
 total_cents integer NOT NULL CHECK(total_cents >= 0), pickup_date date, note text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','declined','cancelled','fulfilled')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE TABLE IF NOT EXISTS vg_order_items (
 order_id uuid NOT NULL REFERENCES vg_orders(id), product_id text NOT NULL REFERENCES vg_products(id),
 product_name text NOT NULL, quantity integer NOT NULL CHECK(quantity > 0), price_cents integer NOT NULL CHECK(price_cents >= 0),
 PRIMARY KEY(order_id, product_id)
)`,
`CREATE TABLE IF NOT EXISTS vg_finance (
 id uuid PRIMARY KEY, entry_date date NOT NULL, description text NOT NULL, category text NOT NULL,
 direction text NOT NULL CHECK(direction IN ('income','expense')), kind text NOT NULL CHECK(kind IN ('planned','actual')),
 amount_cents integer NOT NULL CHECK(amount_cents > 0), created_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE TABLE IF NOT EXISTS vg_sessions (
 token_hash text PRIMARY KEY, email text NOT NULL, expires_at timestamptz NOT NULL
)`,
`CREATE TABLE IF NOT EXISTS vg_limits (
 bucket text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL
)`,
`CREATE TABLE IF NOT EXISTS vg_audit (
 id uuid PRIMARY KEY, action text NOT NULL, target text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
)`,
`CREATE TABLE IF NOT EXISTS vg_setup (
 key text PRIMARY KEY, value text NOT NULL
)`,
`ALTER TABLE vg_bookings ADD COLUMN IF NOT EXISTS destination text NOT NULL DEFAULT 'priego' CHECK(destination IN ('priego','caravaca'))`,
`ALTER TABLE vg_orders ADD COLUMN IF NOT EXISTS destination text NOT NULL DEFAULT 'priego' CHECK(destination IN ('priego','caravaca'))`,
`ALTER TABLE vg_products ADD COLUMN IF NOT EXISTS stock_caravaca integer CHECK(stock_caravaca IS NULL OR stock_caravaca >= 0)`,
`ALTER TABLE vg_finance ADD COLUMN IF NOT EXISTS destination text NOT NULL DEFAULT 'priego' CHECK(destination IN ('priego','caravaca','shared'))`,
`ALTER TABLE vg_orders ADD COLUMN IF NOT EXISTS delivery jsonb,
 ADD COLUMN IF NOT EXISTS shipping_cents integer CHECK(shipping_cents>=0),
 ADD COLUMN IF NOT EXISTS allocations jsonb`,
`CREATE TABLE IF NOT EXISTS vg_purchasing (
 product_id text PRIMARY KEY REFERENCES vg_products(id),
 supplier text NOT NULL, contact text NOT NULL, stage text NOT NULL CHECK(stage IN ('lead','requested','quoted','agreed')),
 cost_cents integer CHECK(cost_cents>=0), extra_cents integer NOT NULL CHECK(extra_cents>=0),
 vat_bp integer CHECK(vat_bp BETWEEN 0 AND 10000), notes text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
)`,
];
schema.push(`CREATE TABLE IF NOT EXISTS vg_meetings (
 id uuid PRIMARY KEY, town text NOT NULL, meeting_day date NOT NULL,
 notes text NOT NULL, followup text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
)`);

schema.push(
 `CREATE TABLE IF NOT EXISTS vg_rfq (
  id uuid PRIMARY KEY, vendor text NOT NULL, recipient text NOT NULL,
  items jsonb NOT NULL, created_at timestamptz DEFAULT now() NOT NULL,
  expires_at timestamptz DEFAULT now()+interval '30 days' NOT NULL,
  closed boolean DEFAULT false NOT NULL, reply jsonb, answered_at timestamptz,
  applied jsonb DEFAULT '{}' NOT NULL
 )`,
 `CREATE UNIQUE INDEX IF NOT EXISTS vg_one_open_request ON vg_rfq(vendor) WHERE NOT closed`,
 `CREATE TABLE IF NOT EXISTS vg_rfq_mail(
  request_id uuid REFERENCES vg_rfq(id), seq int NOT NULL, status text NOT NULL,
  started timestamptz DEFAULT now() NOT NULL, provider_id text, subject text, content text,
  PRIMARY KEY(request_id,seq)
 )`
);
schema.push(`CREATE TABLE IF NOT EXISTS vg_supplier_threads(
 id text PRIMARY KEY, thread text NOT NULL, sender text NOT NULL, recipient text NOT NULL,
 vendor text NOT NULL, subject text NOT NULL, sent timestamptz NOT NULL,
 due date NOT NULL, state text NOT NULL DEFAULT 'waiting', notes text NOT NULL DEFAULT '',
 version integer NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now()
)`);

schema.push(
 `CREATE TABLE IF NOT EXISTS vg_bank (
   id uuid PRIMARY KEY, sealed text NOT NULL, suffix text NOT NULL,
   active boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
 )`,
 `CREATE UNIQUE INDEX IF NOT EXISTS vg_active_bank ON vg_bank(active) WHERE active`,
 `CREATE TABLE IF NOT EXISTS vg_payments (
   id uuid PRIMARY KEY, order_id uuid UNIQUE NOT NULL REFERENCES vg_orders(id),
   provider text NOT NULL CHECK(provider IN ('wise','paypal')),
   bank_id uuid REFERENCES vg_bank(id), invoice text UNIQUE,
   state text NOT NULL CHECK(state IN ('open','paid','refunded','void')),
   amount integer NOT NULL CHECK(amount>0), shipping_cost integer NOT NULL,
   shipping_vat integer NOT NULL, fee integer NOT NULL, margin_bp integer NOT NULL,
   receipt text UNIQUE, refund text UNIQUE, expires timestamptz NOT NULL,
   created_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz, refunded_at timestamptz
 )`
);

schema.push(
 `ALTER TABLE vg_payments ADD COLUMN IF NOT EXISTS mail_state text,
   ADD COLUMN IF NOT EXISTS mail_started timestamptz, ADD COLUMN IF NOT EXISTS mail_id text`,
 `CREATE TABLE IF NOT EXISTS vg_automation (
   kind text PRIMARY KEY, sealed text NOT NULL, bank_id uuid REFERENCES vg_bank(id)
 )`,
 `CREATE TABLE IF NOT EXISTS vg_wise_events (
   movement text PRIMARY KEY, bank_id uuid NOT NULL REFERENCES vg_bank(id),
   amount bigint NOT NULL, occurred timestamptz NOT NULL, ref text,
   matched boolean NOT NULL DEFAULT false, reviewed boolean NOT NULL DEFAULT false
 )`
);

schema.push(`ALTER TABLE vg_payments ADD COLUMN IF NOT EXISTS pp_order text,
 ADD COLUMN IF NOT EXISTS pp_approval text, ADD COLUMN IF NOT EXISTS pp_capture_started boolean DEFAULT false,
 ADD COLUMN IF NOT EXISTS pp_fee integer`,
 `CREATE UNIQUE INDEX IF NOT EXISTS vg_pp_order ON vg_payments(pp_order) WHERE pp_order IS NOT NULL`);


schema.push('ALTER TABLE vg_products ADD COLUMN IF NOT EXISTS instant jsonb');
schema.push('ALTER TABLE vg_orders ADD COLUMN IF NOT EXISTS traffic_source text, ADD COLUMN IF NOT EXISTS traffic_campaign text');
