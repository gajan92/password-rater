-- Enums
CREATE TYPE frequency_type AS ENUM ('weekly', 'biweekly', 'monthly');
CREATE TYPE category_type AS ENUM (
  'income', 'housing', 'transport', 'utilities',
  'telecom', 'loans', 'subscriptions', 'other_expense'
);
CREATE TYPE tx_status AS ENUM ('PEND', 'PAID', 'SKIP', 'ADJ');
CREATE TYPE tx_type AS ENUM ('Income', 'Expense');

-- cashflow_items: recurring income/expense sources
CREATE TABLE cashflow_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  amount      DECIMAL(12,2) NOT NULL,
  frequency   frequency_type NOT NULL,
  first_date  DATE NOT NULL,
  category    category_type NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  is_variable BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- transactions: one row per payment/deposit event per month
CREATE TABLE transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cashflow_item_id UUID REFERENCES cashflow_items(id) ON DELETE SET NULL,
  month_year       DATE NOT NULL,       -- always day=1, e.g. 2026-04-01
  date             DATE NOT NULL,
  description      TEXT NOT NULL,
  est_amount       DECIMAL(12,2) NOT NULL,
  actual_amount    DECIMAL(12,2),
  status           tx_status NOT NULL DEFAULT 'PEND',
  type             tx_type NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_transactions_month ON transactions(month_year);
CREATE INDEX idx_transactions_item  ON transactions(cashflow_item_id);

-- app_settings: single row (id always = 1)
CREATE TABLE app_settings (
  id              INT PRIMARY KEY DEFAULT 1,
  current_month   DATE NOT NULL,
  opening_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
  week_start_day  INT NOT NULL DEFAULT 2,
  CONSTRAINT single_row CHECK (id = 1)
);
