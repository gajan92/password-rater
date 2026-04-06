'use client'

import { TransactionWithBalance, TxStatus } from '@/lib/types'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'

interface TransactionCardListProps {
  transactions: TransactionWithBalance[]
  onStatusChange: (id: string, status: TxStatus) => void
  onActualAmountChange: (id: string, amount: number | null) => void
}

const STATUS_COLORS: Record<TxStatus, string> = {
  PAID: 'border-l-green-500 bg-green-50',
  PEND: 'border-l-slate-300 bg-white',
  SKIP: 'border-l-red-400 bg-red-50 opacity-60',
  ADJ: 'border-l-blue-500 bg-blue-50',
}

export function TransactionCardList({
  transactions,
  onStatusChange,
  onActualAmountChange,
}: TransactionCardListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        No transactions for this month.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx) => (
        <div
          key={tx.id}
          className={cn(
            'rounded-lg border-l-4 border border-slate-200 p-3 shadow-sm',
            STATUS_COLORS[tx.status]
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">{formatDate(tx.date)}</span>
                {tx.type === 'Income' && (
                  <span className="text-xs text-green-600 bg-green-100 px-1.5 py-0.5 rounded">
                    income
                  </span>
                )}
              </div>
              <p
                className={cn(
                  'font-medium text-sm mt-0.5',
                  tx.type === 'Income' ? 'text-green-700' : 'text-slate-800',
                  tx.status === 'SKIP' && 'line-through'
                )}
              >
                {tx.description}
              </p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Est: {formatCurrency(tx.est_amount)}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <Select
                value={tx.status}
                onValueChange={(val) => onStatusChange(tx.id, val as TxStatus)}
              >
                <SelectTrigger className="h-7 text-xs w-24 bg-white/80">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PEND">Pending</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="SKIP">Skip</SelectItem>
                  <SelectItem value="ADJ">Adjusted</SelectItem>
                </SelectContent>
              </Select>

              {tx.running_balance !== null && (
                <span
                  className={cn(
                    'text-xs font-mono font-semibold',
                    tx.running_balance >= 0 ? 'text-green-700' : 'text-red-600'
                  )}
                >
                  {formatCurrency(tx.running_balance)}
                </span>
              )}
            </div>
          </div>

          <div className="mt-2">
            <Input
              type="number"
              step="0.01"
              placeholder={`Actual (est: ${tx.est_amount})`}
              defaultValue={tx.actual_amount !== null ? String(tx.actual_amount) : ''}
              onChange={(e) => {
                const val = e.target.value
                onActualAmountChange(tx.id, val === '' ? null : parseFloat(val))
              }}
              className="h-8 text-sm bg-yellow-50 border-yellow-200 font-mono"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
