'use client'

import { ChevronLeft, ChevronRight, Settings, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSettings } from '@/lib/types'
import { formatCurrency, formatMonthYear } from '@/lib/utils'

interface TopBarProps {
  settings: AppSettings
  viewMonth: string
  onMonthNav: (direction: 'prev' | 'next') => void
  onCloseMonth: () => void
  onManageItems: () => void
  onOpeningBalanceClick: () => void
}

export function TopBar({
  settings,
  viewMonth,
  onMonthNav,
  onCloseMonth,
  onManageItems,
  onOpeningBalanceClick,
}: TopBarProps) {
  const isCurrentMonth = viewMonth === settings.current_month

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-900 text-white px-4 py-3 rounded-lg">
      {/* Month navigation */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onMonthNav('prev')}
          className="text-white hover:bg-slate-700 hover:text-white h-8 w-8"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="text-lg font-semibold min-w-[160px] text-center">
          {formatMonthYear(viewMonth)}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onMonthNav('next')}
          className="text-white hover:bg-slate-700 hover:text-white h-8 w-8"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Opening balance */}
      <button
        onClick={onOpeningBalanceClick}
        className="text-sm text-slate-300 hover:text-white transition-colors text-left sm:text-center"
        title="Click to edit opening balance"
      >
        Opening:{' '}
        <span className="font-mono font-medium text-white">
          {formatCurrency(settings.opening_balance)}
        </span>
      </button>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onCloseMonth}
          disabled={!isCurrentMonth}
          className="bg-transparent text-white border-slate-600 hover:bg-slate-700 hover:text-white disabled:opacity-40"
          title={!isCurrentMonth ? 'Can only close the current month' : 'Close this month and advance to the next'}
        >
          <X className="h-4 w-4 mr-1" />
          Close Month
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onManageItems}
          className="text-white hover:bg-slate-700 hover:text-white"
          title="Manage cashflow items"
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
