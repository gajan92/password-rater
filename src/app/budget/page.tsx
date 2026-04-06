export const dynamic = 'force-dynamic'

import { createSupabaseServerClient } from '@/lib/supabase/server'
import { BudgetPage } from '@/components/budget/BudgetPage'
import { AppSettings, CashflowItem, Transaction } from '@/lib/types'
import { generateTransactions } from '@/lib/budget-logic'

async function getOrInitSettings(supabase: ReturnType<typeof createSupabaseServerClient>): Promise<AppSettings> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .eq('id', 1)
    .single()

  if (error || !data) {
    throw new Error('app_settings not found. Run the seed migration first.')
  }

  return {
    current_month: data.current_month,
    opening_balance: parseFloat(data.opening_balance),
    week_start_day: data.week_start_day,
  }
}

async function ensureTransactionsExist(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  month: string,
  items: CashflowItem[]
): Promise<Transaction[]> {
  // Check if transactions exist for this month
  const { data: existing } = await supabase
    .from('transactions')
    .select('*')
    .eq('month_year', month)
    .order('date')
    .order('type', { ascending: false })

  if (existing && existing.length > 0) {
    return existing as Transaction[]
  }

  // Generate and insert transactions for the month
  const existingKeys = new Set<string>()
  const newTxs = generateTransactions(items, month, existingKeys)

  if (newTxs.length > 0) {
    const { data: inserted } = await supabase
      .from('transactions')
      .insert(newTxs)
      .select()
      .order('date')

    return (inserted as Transaction[]) ?? []
  }

  return []
}

export default async function BudgetPageRoute() {
  const supabase = createSupabaseServerClient()

  const settings = await getOrInitSettings(supabase)

  // Load all cashflow items
  const { data: itemsData } = await supabase
    .from('cashflow_items')
    .select('*')
    .order('category')
    .order('name')

  const items = (itemsData ?? []) as CashflowItem[]

  // Ensure transactions exist for current month (auto-generate on first visit)
  const transactions = await ensureTransactionsExist(supabase, settings.current_month, items)

  return (
    <BudgetPage
      initialSettings={settings}
      initialTransactions={transactions}
      initialItems={items}
    />
  )
}
