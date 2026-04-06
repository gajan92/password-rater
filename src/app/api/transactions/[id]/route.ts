import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = createSupabaseServerClient()
  const { id } = await params
  const body = await req.json()

  const updates: Record<string, unknown> = {}
  if ('status' in body) updates.status = body.status
  if ('actual_amount' in body) updates.actual_amount = body.actual_amount
  if ('description' in body) updates.description = body.description

  const { data, error } = await supabase
    .from('transactions')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
