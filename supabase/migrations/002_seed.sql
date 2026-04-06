-- Default app settings: start at April 2026 with $0 opening balance
INSERT INTO app_settings (id, current_month, opening_balance, week_start_day)
VALUES (1, '2026-04-01', 0, 2)
ON CONFLICT (id) DO NOTHING;

-- 22 cashflow items seeded from spec
INSERT INTO cashflow_items (name, amount, frequency, first_date, category, is_active, is_variable)
VALUES
  -- Income
  ('Canada Life',     1694.00, 'biweekly', '2026-02-27', 'income',        true, false),
  ('Mat EI',          1232.00, 'biweekly', '2026-02-20', 'income',        true, false),
  ('Child Benefit',    400.00, 'monthly',  '2026-03-20', 'income',        true, false),
  ('Uber',               0.00, 'weekly',   '2026-03-03', 'income',        true, true),
  -- Housing
  ('Mortgage',       -3665.00, 'monthly',  '2026-03-01', 'housing',       true, false),
  ('Home Insurance',  -200.00, 'monthly',  '2026-03-01', 'housing',       true, false),
  -- Transport
  ('Toyota',          -294.00, 'biweekly', '2026-03-06', 'transport',     true, false),
  ('Auto Insurance',  -160.00, 'monthly',  '2026-03-01', 'transport',     true, false),
  -- Utilities
  ('Water Rental',     -56.00, 'monthly',  '2026-03-01', 'utilities',     true, false),
  ('Enbridge',         -70.00, 'monthly',  '2026-03-01', 'utilities',     true, false),
  ('Elexicon',        -120.00, 'monthly',  '2026-03-01', 'utilities',     true, false),
  -- Telecom
  ('Internet',        -222.00, 'monthly',  '2026-03-01', 'telecom',       true, false),
  ('Telus',           -107.00, 'monthly',  '2026-03-15', 'telecom',       true, false),
  ('Rogers',          -117.00, 'monthly',  '2026-03-02', 'telecom',       true, false),
  -- Loans
  ('Student Loan',    -180.00, 'monthly',  '2026-03-01', 'loans',         true, false),
  ('Uplift',          -194.00, 'monthly',  '2026-03-01', 'loans',         true, false),
  ('Flexiti',         -200.00, 'monthly',  '2026-03-01', 'loans',         true, false),
  -- Subscriptions
  ('Netflix',          -28.00, 'monthly',  '2026-03-15', 'subscriptions', true, false),
  ('Youtube',          -26.00, 'monthly',  '2026-03-15', 'subscriptions', true, false),
  ('IPTV',             -15.00, 'monthly',  '2026-03-15', 'subscriptions', true, false),
  ('iCloud',           -12.00, 'monthly',  '2026-03-15', 'subscriptions', true, false),
  -- Other
  ('Gym',              -31.00, 'biweekly', '2026-03-06', 'other_expense', true, false);
