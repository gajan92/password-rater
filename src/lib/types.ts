export type Frequency = 'weekly' | 'biweekly' | 'monthly'
export type Category =
  | 'income'
  | 'housing'
  | 'transport'
  | 'utilities'
  | 'telecom'
  | 'loans'
  | 'subscriptions'
  | 'other_expense'
export type TxStatus = 'PEND' | 'PAID' | 'SKIP' | 'ADJ'
export type TxType = 'Income' | 'Expense'

export interface CashflowItem {
  id: string
  name: string
  amount: number
  frequency: Frequency
  first_date: string // ISO date string e.g. "2026-03-01"
  category: Category
  is_active: boolean
  is_variable: boolean
}

export interface Transaction {
  id: string
  cashflow_item_id: string | null
  month_year: string // e.g. "2026-04-01"
  date: string
  description: string
  est_amount: number
  actual_amount: number | null
  status: TxStatus
  type: TxType
}

export interface AppSettings {
  current_month: string
  opening_balance: number
  week_start_day: number
}

// Derived type used in UI rendering
export interface TransactionWithBalance extends Transaction {
  effective_amount: number
  running_balance: number | null // null for PEND/SKIP rows
}

export interface BudgetSummary {
  actual_balance: number
  pending_income: number
  pending_bills: number
  expected_closing: number
}
