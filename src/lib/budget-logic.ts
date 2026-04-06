import {
  CashflowItem,
  Transaction,
  TransactionWithBalance,
  BudgetSummary,
  TxStatus,
  TxType,
} from './types'

// ─── Date helpers ────────────────────────────────────────────────────────────

function daysInMonth(year: number, month: number): number {
  // month is 1-indexed
  return new Date(year, month, 0).getDate()
}

function toDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function parseDateStr(dateStr: string): { year: number; month: number; day: number } {
  const [year, month, day] = dateStr.split('-').map(Number)
  return { year, month, day }
}

// Returns all dates (as ISO strings) within targetYear/targetMonth that fall
// on the biweekly/weekly cycle anchored at firstDate (stepping by stepDays).
function getCycleDatesInMonth(
  firstDateStr: string,
  targetYear: number,
  targetMonth: number,
  stepDays: number
): string[] {
  const { year: fy, month: fm, day: fd } = parseDateStr(firstDateStr)

  // Convert firstDate to a JS Date (noon to avoid DST edge cases)
  let cursor = new Date(fy, fm - 1, fd, 12)
  const monthStart = new Date(targetYear, targetMonth - 1, 1, 12)
  const monthEnd = new Date(targetYear, targetMonth - 1, daysInMonth(targetYear, targetMonth), 12)

  // Walk forward from firstDate until we reach the target month or pass it
  if (cursor > monthEnd) return []

  // Step forward until cursor is within or past the month start
  while (cursor < monthStart) {
    cursor = new Date(cursor.getTime() + stepDays * 86400000)
  }

  const results: string[] = []
  while (cursor <= monthEnd) {
    const y = cursor.getFullYear()
    const m = cursor.getMonth() + 1
    const d = cursor.getDate()
    results.push(toDateStr(y, m, d))
    cursor = new Date(cursor.getTime() + stepDays * 86400000)
  }

  return results
}

// ─── Transaction Generation ───────────────────────────────────────────────────

/**
 * Given active CashflowItems and a target month (ISO "YYYY-MM-01"),
 * generates Transaction rows (without id/created_at).
 *
 * existingKeys: Set of "cashflow_item_id|date" strings already in DB — skip these.
 * Returns new transactions only (idempotent).
 */
export function generateTransactions(
  items: CashflowItem[],
  monthYear: string, // e.g. "2026-04-01"
  existingKeys: Set<string>
): Omit<Transaction, 'id'>[] {
  const { year: targetYear, month: targetMonth } = parseDateStr(monthYear)
  const maxDay = daysInMonth(targetYear, targetMonth)
  const results: Omit<Transaction, 'id'>[] = []

  for (const item of items) {
    if (!item.is_active) continue

    const type: TxType = item.amount >= 0 ? 'Income' : 'Expense'
    const est_amount = item.amount

    let dates: string[] = []

    if (item.frequency === 'monthly') {
      const { day: fd } = parseDateStr(item.first_date)
      const day = Math.min(fd, maxDay)
      dates = [toDateStr(targetYear, targetMonth, day)]
    } else if (item.frequency === 'biweekly') {
      dates = getCycleDatesInMonth(item.first_date, targetYear, targetMonth, 14)
    } else if (item.frequency === 'weekly') {
      dates = getCycleDatesInMonth(item.first_date, targetYear, targetMonth, 7)
    }

    for (const date of dates) {
      const key = `${item.id}|${date}`
      if (existingKeys.has(key)) continue

      results.push({
        cashflow_item_id: item.id,
        month_year: monthYear,
        date,
        description: item.name,
        est_amount,
        actual_amount: null,
        status: 'PEND',
        type,
      })
    }
  }

  // Sort: date ASC, then Income before Expense on same date
  results.sort((a, b) => {
    if (a.date < b.date) return -1
    if (a.date > b.date) return 1
    if (a.type === 'Income' && b.type !== 'Income') return -1
    if (b.type === 'Income' && a.type !== 'Income') return 1
    return 0
  })

  return results
}

// ─── Balance Calculation ──────────────────────────────────────────────────────

/**
 * Sorts transactions by date/type and attaches running_balance.
 * Only PAID and ADJ rows get a running_balance value.
 * PEND and SKIP rows get null (shown as blank in UI).
 */
export function computeBalances(
  transactions: Transaction[],
  openingBalance: number
): TransactionWithBalance[] {
  // Sort by date ASC, Income before Expense on same date
  const sorted = [...transactions].sort((a, b) => {
    if (a.date < b.date) return -1
    if (a.date > b.date) return 1
    if (a.type === 'Income' && b.type !== 'Income') return -1
    if (b.type === 'Income' && a.type !== 'Income') return 1
    return 0
  })

  let running = openingBalance

  return sorted.map((tx) => {
    const effective_amount = tx.actual_amount !== null ? tx.actual_amount : tx.est_amount
    const isCleared = tx.status === 'PAID' || tx.status === 'ADJ'

    let running_balance: number | null = null
    if (isCleared) {
      running += effective_amount
      running_balance = running
    }

    return { ...tx, effective_amount, running_balance }
  })
}

/**
 * Derives the 4 summary card values from computed transactions.
 */
export function computeSummary(
  transactions: TransactionWithBalance[],
  openingBalance: number
): BudgetSummary {
  let actual_balance = openingBalance
  let pending_income = 0
  let pending_bills = 0

  for (const tx of transactions) {
    if (tx.status === 'PAID' || tx.status === 'ADJ') {
      actual_balance = tx.running_balance ?? actual_balance
    } else if (tx.status === 'PEND') {
      if (tx.effective_amount > 0) {
        pending_income += tx.effective_amount
      } else {
        pending_bills += tx.effective_amount
      }
    }
    // SKIP rows are excluded from all sums
  }

  const expected_closing = actual_balance + pending_income + pending_bills

  return { actual_balance, pending_income, pending_bills, expected_closing }
}

/**
 * Computes monthly summary totals (for the MonthlySummary section).
 * Includes all non-SKIP transactions.
 */
export function computeMonthlyTotals(transactions: TransactionWithBalance[]) {
  let totalIncome = 0
  let totalExpenses = 0

  for (const tx of transactions) {
    if (tx.status === 'SKIP') continue
    if (tx.effective_amount > 0) {
      totalIncome += tx.effective_amount
    } else {
      totalExpenses += tx.effective_amount
    }
  }

  const netCashFlow = totalIncome + totalExpenses
  const savingsRate = totalIncome > 0 ? (netCashFlow / totalIncome) * 100 : 0

  return { totalIncome, totalExpenses, netCashFlow, savingsRate }
}
