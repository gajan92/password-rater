'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CashflowItem, Frequency, Category } from '@/lib/types'

interface ItemFormProps {
  item?: CashflowItem
  onSave: (item: CashflowItem) => void
  onCancel: () => void
}

export function ItemForm({ item, onSave, onCancel }: ItemFormProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [amount, setAmount] = useState(item ? String(item.amount) : '')
  const [frequency, setFrequency] = useState<Frequency>(item?.frequency ?? 'monthly')
  const [firstDate, setFirstDate] = useState(item?.first_date ?? '')
  const [category, setCategory] = useState<Category>(item?.category ?? 'other_expense')
  const [isVariable, setIsVariable] = useState(item?.is_variable ?? false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const numAmount = parseFloat(amount)
    if (!name || isNaN(numAmount) || !firstDate) {
      setError('Name, amount, and first date are required')
      return
    }

    setIsSubmitting(true)
    try {
      const url = item ? `/api/cashflow-items/${item.id}` : '/api/cashflow-items'
      const method = item ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          amount: numAmount,
          frequency,
          first_date: firstDate,
          category,
          is_variable: isVariable,
          is_active: true,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save')
      }

      const saved = await res.json()
      onSave(saved)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="e.g. Mortgage"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Amount (CAD)</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            placeholder="-1500.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="font-mono"
            required
          />
          <p className="text-xs text-slate-400">Negative = expense</p>
        </div>

        <div className="space-y-1.5">
          <Label>Frequency</Label>
          <Select value={frequency} onValueChange={(v) => setFrequency(v as Frequency)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="biweekly">Biweekly</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="first_date">First Date</Label>
        <Input
          id="first_date"
          type="date"
          value={firstDate}
          onChange={(e) => setFirstDate(e.target.value)}
          required
        />
        <p className="text-xs text-slate-400">Anchor date for recurring schedule</p>
      </div>

      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="housing">Housing</SelectItem>
            <SelectItem value="transport">Transport</SelectItem>
            <SelectItem value="utilities">Utilities</SelectItem>
            <SelectItem value="telecom">Telecom</SelectItem>
            <SelectItem value="loans">Loans</SelectItem>
            <SelectItem value="subscriptions">Subscriptions</SelectItem>
            <SelectItem value="other_expense">Other Expense</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="is_variable"
          type="checkbox"
          checked={isVariable}
          onChange={(e) => setIsVariable(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300"
        />
        <Label htmlFor="is_variable" className="cursor-pointer">
          Variable amount (e.g. Uber — user enters actual each time)
        </Label>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? 'Saving...' : item ? 'Save Changes' : 'Add Item'}
        </Button>
      </div>
    </form>
  )
}
