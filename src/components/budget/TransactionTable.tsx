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

interface TransactionTableProps {
  transactions: TransactionWithBalance[]
  onStatusChange: (id: string, status: TxStatus) => void
  onActualAmountChange: (id: string, amount: number | null) => void
}

const STATUS_COLORS: Record<TxStatus, string> = {
  PAID: 'bg-green-50',
  PEND: 'bg-white',
  SKIP: 'bg-red-50',
  ADJ: 'bg-blue-50',
}

const STATUS_LABELS: Record<TxStatus, string> = {
  PAID: 'Paid',
  PEND: 'Pending',
  SKIP: 'Skip',
  ADJ: 'Adjusted',
}

export function TransactionTable({
  transactions,
  onStatusChange,
  onActualAmountChange,
}: TransactionTableProps) {
  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-3 py-3 font-medium text-slate-600 w-32">Status</th>
              <th className="text-left px-3 py-3 font-medium text-slate-600 w-24">Date</th>
              <th className="text-left px-3 py-3 font-medium text-slate-600">Description</th>
              <th className="text-right px-3 py-3 font-medium text-slate-400 w-28">Estimated</th>
              <th className="text-right px-3 py-3 font-medium text-slate-600 w-32">Actual</th>
              <th className="text-right px-3 py-3 font-medium text-slate-600 w-32">Balance</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr
                key={tx.id}
                className={cn(
                  'border-b border-slate-100 transition-colors',
                  STATUS_COLORS[tx.status],
                  tx.status === 'SKIP' && 'opacity-60'
                )}
              >
                {/* Status */}
                <td className="px-3 py-2">
                  <Select
                    value={tx.status}
                    onValueChange={(val) => onStatusChange(tx.id, val as TxStatus)}
                  >
                    <SelectTrigger className="h-8 text-xs border-slate-200 bg-white/80 w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PEND">Pending</SelectItem>
                      <SelectItem value="PAID">Paid</SelectItem>
                      <SelectItem value="SKIP">Skip</SelectItem>
                      <SelectItem value="ADJ">Adjusted</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* Date */}
                <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                  {formatDate(tx.date)}
                </td>

                {/* Description */}
                <td className="px-3 py-2">
                  <span
                    className={cn(
                      'font-medium',
                      tx.type === 'Income' ? 'text-green-700' : 'text-slate-800',
                      tx.status === 'SKIP' && 'line-through'
                    )}
                  >
                    {tx.description}
                  </span>
                  {tx.type === 'Income' && (
                    <span className="ml-2 text-xs text-green-600 bg-green-100 px-1.5 py-0.5 rounded">
                      income
                    </span>
                  )}
                </td>

                {/* Est Amount */}
                <td className="px-3 py-2 text-right font-mono text-slate-400 text-sm">
                  {formatCurrency(tx.est_amount)}
                </td>

                {/* Actual Amount */}
                <td className="px-3 py-2 text-right">
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={String(tx.est_amount)}
                    defaultValue={tx.actual_amount !== null ? String(tx.actual_amount) : ''}
                    onChange={(e) => {
                      const val = e.target.value
                      onActualAmountChange(tx.id, val === '' ? null : parseFloat(val))
                    }}
                    className="h-8 text-right text-sm w-28 ml-auto bg-yellow-50 border-yellow-200 font-mono"
                    title="Enter actual amount"
                  />
                </td>

                {/* Running Balance */}
                <td className="px-3 py-2 text-right font-mono font-semibold">
                  {tx.running_balance !== null ? (
                    <span
                      className={
                        tx.running_balance >= 0 ? 'text-green-700' : 'text-red-600'
                      }
                    >
                      {formatCurrency(tx.running_balance)}
                    </span>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                  No transactions for this month. They will be generated automatically.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
