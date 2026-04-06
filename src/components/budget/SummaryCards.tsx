import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BudgetSummary } from '@/lib/types'
import { formatCurrency } from '@/lib/utils'

interface SummaryCardsProps {
  summary: BudgetSummary
}

function AmountDisplay({ amount, alwaysColor = false }: { amount: number; alwaysColor?: boolean }) {
  const isPositive = amount >= 0
  const colorClass = alwaysColor
    ? isPositive
      ? 'text-green-600'
      : 'text-red-600'
    : amount > 0
      ? 'text-green-600'
      : amount < 0
        ? 'text-red-600'
        : 'text-slate-900'

  return (
    <span className={`text-2xl font-bold font-mono ${colorClass}`}>
      {formatCurrency(amount)}
    </span>
  )
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide text-sm">
            Actual Balance
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <AmountDisplay amount={summary.actual_balance} alwaysColor />
          <p className="text-xs text-slate-500 mt-1">cleared transactions</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide text-sm">
            Pending Income
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <span className="text-2xl font-bold font-mono text-blue-600">
            {formatCurrency(summary.pending_income)}
          </span>
          <p className="text-xs text-slate-500 mt-1">still to arrive</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide text-sm">
            Pending Bills
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <span className="text-2xl font-bold font-mono text-orange-600">
            {formatCurrency(summary.pending_bills)}
          </span>
          <p className="text-xs text-slate-500 mt-1">still to clear</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide text-sm">
            Expected Closing
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <AmountDisplay amount={summary.expected_closing} alwaysColor />
          <p className="text-xs text-slate-500 mt-1">when everything clears</p>
        </CardContent>
      </Card>
    </div>
  )
}
