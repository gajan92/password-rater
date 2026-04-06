import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { generateTransactions } from '@/lib/budget-logic'
import { CashflowItem } from '@/lib/types'

export async function POST(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const body = await req.json()
  const { month } = body // e.g. "2026-04-01"

  if (!month) {
    return NextResponse.json({ error: 'month required (e.g. 2026-04-01)' }, { status: 400 })
  }

  // Load all active cashflow items
  const { data: items, error: itemsError } = await supabase
    .from('cashflow_items')
    .select('*')
    .eq('is_active', true)

  if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 })

  // Load existing transactions for this month to ensure idempotency
  const { data: existing, error: existingError } = await supabase
    .from('transactions')
    .select('cashflow_item_id, date')
    .eq('month_year', month)
    .not('cashflow_item_id', 'is', null)

  if (existingError) return NextResponse.json({ error: existingError.message }, { status: 500 })

  const existingKeys = new Set(
    (existing ?? []).map((tx) => `${tx.cashflow_item_id}|${tx.date}`)
  )

  // Generate new transactions
  const newTransactions = generateTransactions(items as CashflowItem[], month, existingKeys)

  if (newTransactions.length === 0) {
    return NextResponse.json({ count: 0, message: 'No new transactions to generate' })
  }

  const { data: inserted, error: insertError } = await supabase
    .from('transactions')
    .insert(newTransactions)
    .select()

  if (insertError) return NextResponse.json({ error: insertError.message }, { status: 500 })

  return NextResponse.json({ count: inserted?.length ?? 0 })
}
