'use client'

import { useState } from 'react'
import { Plus, Pencil, Power } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { ItemForm } from './ItemForm'
import { CashflowItem, Category } from '@/lib/types'
import { formatCurrency } from '@/lib/utils'

interface ManageItemsPanelProps {
  open: boolean
  onClose: () => void
  items: CashflowItem[]
  onItemsChange: (items: CashflowItem[]) => void
}

const CATEGORY_LABELS: Record<Category, string> = {
  income: 'Income',
  housing: 'Housing',
  transport: 'Transport',
  utilities: 'Utilities',
  telecom: 'Telecom',
  loans: 'Loans',
  subscriptions: 'Subscriptions',
  other_expense: 'Other',
}

const CATEGORY_ORDER: Category[] = [
  'income',
  'housing',
  'transport',
  'utilities',
  'telecom',
  'loans',
  'subscriptions',
  'other_expense',
]

export function ManageItemsPanel({ open, onClose, items, onItemsChange }: ManageItemsPanelProps) {
  const [editingItem, setEditingItem] = useState<CashflowItem | null>(null)
  const [addingNew, setAddingNew] = useState(false)

  const handleSave = (saved: CashflowItem) => {
    const existing = items.find((i) => i.id === saved.id)
    if (existing) {
      onItemsChange(items.map((i) => (i.id === saved.id ? saved : i)))
    } else {
      onItemsChange([...items, saved])
    }
    setEditingItem(null)
    setAddingNew(false)
  }

  const handleToggleActive = async (item: CashflowItem) => {
    const res = await fetch(`/api/cashflow-items/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !item.is_active }),
    })
    if (res.ok) {
      const updated = await res.json()
      onItemsChange(items.map((i) => (i.id === updated.id ? updated : i)))
    }
  }

  // Group items by category
  const grouped = CATEGORY_ORDER.reduce<Record<string, CashflowItem[]>>((acc, cat) => {
    const catItems = items.filter((i) => i.category === cat)
    if (catItems.length > 0) acc[cat] = catItems
    return acc
  }, {})

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle>Manage Cashflow Items</SheetTitle>
        </SheetHeader>

        {(addingNew || editingItem) ? (
          <div>
            <h3 className="font-medium mb-3">
              {editingItem ? `Edit: ${editingItem.name}` : 'Add New Item'}
            </h3>
            <ItemForm
              item={editingItem ?? undefined}
              onSave={handleSave}
              onCancel={() => {
                setEditingItem(null)
                setAddingNew(false)
              }}
            />
          </div>
        ) : (
          <>
            <Button
              onClick={() => setAddingNew(true)}
              className="w-full mb-4"
              variant="outline"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Item
            </Button>

            <div className="space-y-4">
              {Object.entries(grouped).map(([cat, catItems]) => (
                <div key={cat}>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2 px-1">
                    {CATEGORY_LABELS[cat as Category]}
                  </h3>
                  <div className="space-y-1">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between rounded-md px-3 py-2 text-sm border ${
                          item.is_active
                            ? 'bg-white border-slate-200'
                            : 'bg-slate-50 border-slate-200 opacity-50'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <span className={`font-medium ${!item.is_active ? 'line-through' : ''}`}>
                            {item.name}
                          </span>
                          <span className="ml-2 text-xs text-slate-400 capitalize">
                            {item.frequency}
                          </span>
                          {item.is_variable && (
                            <span className="ml-1 text-xs text-blue-500">variable</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-sm font-medium ${
                              item.amount >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {formatCurrency(item.amount)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setEditingItem(item)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={`h-7 w-7 ${item.is_active ? 'text-slate-600' : 'text-green-600'}`}
                            onClick={() => handleToggleActive(item)}
                            title={item.is_active ? 'Deactivate' : 'Reactivate'}
                          >
                            <Power className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
