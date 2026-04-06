import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { generateTransactions } from '@/lib/budget-logic'
import { CashflowItem } from '@/lib/types'

function addOneMonth(monthYear: string): string {
  const [year, month] = monthYear.split('-').map(Number)
  const d = new Date(year, month - 1 + 1, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

export async function POST(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const body = await req.json()
  const { closing_balance } = body

  if (closing_balance === undefined) {
    return NextResponse.json({ error: 'closing_balance required' }, { status: 400 })
  }

  // Get current settings
  const { data: settings, error: settingsError } = await supabase
    .from('app_settings')
    .select('*')
    .eq('id', 1)
    .single()

  if (settingsError) return NextResponse.json({ error: settingsError.message }, { status: 500 })

  const nextMonth = addOneMonth(settings.current_month)

  // Advance current_month and set new opening_balance
  const { data: newSettings, error: updateError } = await supabase
    .from('app_settings')
    .update({ current_month: nextMonth, opening_balance: closing_balance })
    .eq('id', 1)
    .select()
    .single()

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

  // Auto-generate transactions for the new month
  const { data: items, error: itemsError } = await supabase
    .from('cashflow_items')
    .select('*')
    .eq('is_active', true)

  if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 })

  const { data: existing } = await supabase
    .from('transactions')
    .select('cashflow_item_id, date')
    .eq('month_year', nextMonth)
    .not('cashflow_item_id', 'is', null)

  const existingKeys = new Set(
    (existing ?? []).map((tx) => `${tx.cashflow_item_id}|${tx.date}`)
  )

  const newTransactions = generateTransactions(items as CashflowItem[], nextMonth, existingKeys)

  if (newTransactions.length > 0) {
    await supabase.from('transactions').insert(newTransactions)
  }

  return NextResponse.json({ settings: newSettings, next_month: nextMonth })
}
