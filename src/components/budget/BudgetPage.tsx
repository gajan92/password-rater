'use client'

import { useState, useCallback, useRef } from 'react'
import { Plus } from 'lucide-react'
import { TopBar } from './TopBar'
import { SummaryCards } from './SummaryCards'
import { TransactionTable } from './TransactionTable'
import { TransactionCardList } from './TransactionCardList'
import { MonthlySummary } from './MonthlySummary'
import { AddTransactionModal } from './AddTransactionModal'
import { ManageItemsPanel } from './ManageItemsPanel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { AppSettings, CashflowItem, Transaction, TransactionWithBalance, TxStatus } from '@/lib/types'
import { computeBalances, computeSummary, computeMonthlyTotals } from '@/lib/budget-logic'
import { addMonths, formatCurrency } from '@/lib/utils'

interface BudgetPageProps {
  initialSettings: AppSettings
  initialTransactions: Transaction[]
  initialItems: CashflowItem[]
}

export function BudgetPage({
  initialSettings,
  initialTransactions,
  initialItems,
}: BudgetPageProps) {
  const [settings, setSettings] = useState<AppSettings>(initialSettings)
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [items, setItems] = useState<CashflowItem[]>(initialItems)
  const [viewMonth, setViewMonth] = useState(initialSettings.current_month)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [isEditingBalance, setIsEditingBalance] = useState(false)
  const [newOpeningBalance, setNewOpeningBalance] = useState('')
  const [isLoadingMonth, setIsLoadingMonth] = useState(false)

  // Debounce timer ref for actual_amount updates
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  // Compute derived data
  const txWithBalances: TransactionWithBalance[] = computeBalances(transactions, settings.opening_balance)
  const summary = computeSummary(txWithBalances, settings.opening_balance)
  const { totalIncome, totalExpenses, netCashFlow, savingsRate } = computeMonthlyTotals(txWithBalances)

  const loadMonth = useCallback(async (month: string) => {
    setIsLoadingMonth(true)
    try {
      // Auto-open month if viewing current month and it might have no transactions
      if (month === settings.current_month) {
        await fetch('/api/month/open', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ month }),
        })
      }

      const res = await fetch(`/api/transactions?month=${month}`)
      if (res.ok) {
        const data = await res.json()
        setTransactions(data)
      }
    } finally {
      setIsLoadingMonth(false)
    }
  }, [settings.current_month])

  const handleMonthNav = async (direction: 'prev' | 'next') => {
    const newMonth = addMonths(viewMonth, direction === 'next' ? 1 : -1)
    setViewMonth(newMonth)

    // Load settings if navigating to current month (opening balance may differ)
    if (newMonth === settings.current_month) {
      const res = await fetch('/api/settings')
      if (res.ok) {
        const s = await res.json()
        setSettings(s)
      }
    }

    await loadMonth(newMonth)
  }

  const handleStatusChange = async (id: string, status: TxStatus) => {
    // Optimistic update
    setTransactions((prev) => prev.map((tx) => (tx.id === id ? { ...tx, status } : tx)))

    const res = await fetch(`/api/transactions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })

    if (!res.ok) {
      // Revert on failure
      await loadMonth(viewMonth)
    }
  }

  const handleActualAmountChange = (id: string, amount: number | null) => {
    // Optimistic update
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, actual_amount: amount } : tx))
    )

    // Debounce the actual API call
    clearTimeout(debounceTimers.current[id])
    debounceTimers.current[id] = setTimeout(async () => {
      await fetch(`/api/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actual_amount: amount }),
      })
    }, 500)
  }

  const handleCloseMonth = async () => {
    setIsClosing(true)
    try {
      const closing_balance = summary.expected_closing

      const res = await fetch('/api/month/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ closing_balance }),
      })

      if (res.ok) {
        const { settings: newSettings } = await res.json()
        setSettings(newSettings)
        setViewMonth(newSettings.current_month)
        setIsCloseConfirmOpen(false)

        // Load new month transactions
        const txRes = await fetch(`/api/transactions?month=${newSettings.current_month}`)
        if (txRes.ok) {
          setTransactions(await txRes.json())
        }
      }
    } finally {
      setIsClosing(false)
    }
  }

  const handleOpeningBalanceSave = async () => {
    const val = parseFloat(newOpeningBalance)
    if (isNaN(val)) return

    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opening_balance: val }),
    })

    if (res.ok) {
      const updated = await res.json()
      setSettings(updated)
    }
    setIsEditingBalance(false)
    setNewOpeningBalance('')
  }

  const handleAddTransaction = (tx: Transaction) => {
    setTransactions((prev) => [...prev, tx])
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-4 space-y-4">
        {/* Top bar */}
        <TopBar
          settings={settings}
          viewMonth={viewMonth}
          onMonthNav={handleMonthNav}
          onCloseMonth={() => setIsCloseConfirmOpen(true)}
          onManageItems={() => setIsPanelOpen(true)}
          onOpeningBalanceClick={() => {
            setNewOpeningBalance(String(settings.opening_balance))
            setIsEditingBalance(true)
          }}
        />

        {/* Summary cards */}
        <SummaryCards summary={summary} />

        {/* Loading indicator */}
        {isLoadingMonth && (
          <div className="text-center py-2 text-sm text-slate-500">Loading transactions...</div>
        )}

        {/* Transaction list */}
        {!isLoadingMonth && (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <TransactionTable
                transactions={txWithBalances}
                onStatusChange={handleStatusChange}
                onActualAmountChange={handleActualAmountChange}
              />
            </div>

            {/* Mobile card list */}
            <div className="md:hidden">
              <TransactionCardList
                transactions={txWithBalances}
                onStatusChange={handleStatusChange}
                onActualAmountChange={handleActualAmountChange}
              />
            </div>
          </>
        )}

        {/* Add transaction button */}
        <Button
          variant="outline"
          onClick={() => setIsAddModalOpen(true)}
          className="w-full border-dashed"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add One-off Transaction
        </Button>

        {/* Monthly summary */}
        <MonthlySummary
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
          netCashFlow={netCashFlow}
          savingsRate={savingsRate}
        />
      </div>

      {/* Add transaction modal */}
      <AddTransactionModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        monthYear={viewMonth}
        onAdd={handleAddTransaction}
      />

      {/* Manage items panel */}
      <ManageItemsPanel
        open={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        items={items}
        onItemsChange={setItems}
      />

      {/* Close month confirmation */}
      <Dialog open={isCloseConfirmOpen} onOpenChange={(o) => !o && setIsCloseConfirmOpen(false)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Close Month</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-slate-600">
            <p>This will:</p>
            <ul className="list-disc list-inside space-y-1 text-slate-700">
              <li>
                Set closing balance to{' '}
                <strong className="font-mono">{formatCurrency(summary.expected_closing)}</strong>
              </li>
              <li>Advance to the next month</li>
              <li>Generate transactions for the new month</li>
            </ul>
            <p className="text-slate-500 text-xs">
              Tip: Mark all remaining transactions as PAID or SKIP before closing.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCloseConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCloseMonth} disabled={isClosing}>
              {isClosing ? 'Closing...' : 'Close Month'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit opening balance */}
      <Dialog open={isEditingBalance} onOpenChange={(o) => !o && setIsEditingBalance(false)}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle>Edit Opening Balance</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Set the starting balance for {viewMonth.slice(0, 7)}.
            </p>
            <Input
              type="number"
              step="0.01"
              value={newOpeningBalance}
              onChange={(e) => setNewOpeningBalance(e.target.value)}
              className="font-mono"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleOpeningBalanceSave()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingBalance(false)}>
              Cancel
            </Button>
            <Button onClick={handleOpeningBalanceSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
