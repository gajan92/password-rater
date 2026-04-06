import { formatCurrency } from '@/lib/utils'

interface MonthlySummaryProps {
  totalIncome: number
  totalExpenses: number
  netCashFlow: number
  savingsRate: number
}

export function MonthlySummary({
  totalIncome,
  totalExpenses,
  netCashFlow,
  savingsRate,
}: MonthlySummaryProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <h3 className="text-sm font-semibold text-slate-600 mb-3 uppercase tracking-wide">
        Monthly Summary
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-slate-500">Total Income</p>
          <p className="font-mono font-semibold text-green-700">{formatCurrency(totalIncome)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Total Expenses</p>
          <p className="font-mono font-semibold text-red-600">{formatCurrency(totalExpenses)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Net Cash Flow</p>
          <p
            className={`font-mono font-semibold ${
              netCashFlow >= 0 ? 'text-green-700' : 'text-red-600'
            }`}
          >
            {formatCurrency(netCashFlow)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Savings Rate</p>
          <p
            className={`font-mono font-semibold ${
              savingsRate >= 0 ? 'text-green-700' : 'text-red-600'
            }`}
          >
            {savingsRate.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  )
}
