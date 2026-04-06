import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const { searchParams } = new URL(req.url)
  const month = searchParams.get('month')

  if (!month) {
    return NextResponse.json({ error: 'month query param required (e.g. 2026-04-01)' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('month_year', month)
    .order('date')
    .order('type', { ascending: false }) // 'Income' sorts before 'Expense' desc

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const body = await req.json()

  const { month_year, date, description, est_amount, actual_amount, status, type } = body

  if (!month_year || !date || !description || est_amount === undefined || !type) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      cashflow_item_id: body.cashflow_item_id ?? null,
      month_year,
      date,
      description,
      est_amount,
      actual_amount: actual_amount ?? null,
      status: status ?? 'PEND',
      type,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
