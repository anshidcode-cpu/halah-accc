'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/format'

type Props = {
  initialTab: string
  bookings: {
    id: string
    bookingRef: string
    totalInvoice: number
    supplierCostTotal: number
    customer: { name: string }
    receipts: { amount: number }[]
  }[]
  receipts: {
    id: string
    receiptNo: string
    amount: number
    paymentMethod: string
    account: string
    receiptDate: string
    customer: { name: string }
    booking: { bookingRef: string }
  }[]
  suppliers: { id: string; name: string }[]
  supplierBills: {
    id: string
    billNo: string
    amount: number
    status: string
    supplier: { id: string; name: string }
    booking: { id: string; bookingRef: string }
    payments: { amount: number }[]
  }[]
  supplierPayments: {
    id: string
    paymentNo: string
    amount: number
    paymentMethod: string
    account: string
    paymentDate: string
    supplier: { name: string }
  }[]
  expenses: {
    id: string
    expenseNo: string
    category: string
    amount: number
    paymentAccount: string
    paymentMethod: string
    expenseDate: string
    paidTo: string | null
  }[]
  refunds: {
    id: string
    refundNo: string
    amount: number
    reason: string
    status: string
    createdAt: string
    booking: { bookingRef: string; customer: { name: string } }
  }[]
}

const ACCOUNT_OPTIONS = [
  'Main Cash',
  'HDFC Bank',
  'ICICI Bank',
  'SBI Bank',
  'Axis Bank',
  'Federal Bank',
  'Canara Bank',
  'South Indian Bank',
  'Kotak Mahindra Bank',
] as const

export function FinanceWorkspace({
  initialTab,
  bookings,
  receipts,
  suppliers,
  supplierBills,
  supplierPayments,
  expenses,
  refunds,
}: Props) {
  const router = useRouter()
  const [tab, setTab] = useState(initialTab || 'receipts')

  // Receipt Form
  const [recBookingId, setRecBookingId] = useState(bookings[0]?.id || '')
  const [recAmount, setRecAmount] = useState('')
  const [recMethod, setRecMethod] = useState('Bank Transfer')
  const [recAccount, setRecAccount] = useState('HDFC Bank')

  // Supplier Payment Form
  const [supId, setSupId] = useState(suppliers[0]?.id || '')
  const [supBillId, setSupBillId] = useState('')
  const [supAmount, setSupAmount] = useState('')
  const [supAccount, setSupAccount] = useState('HDFC Bank')

  // Expense Form
  const [expCategory, setExpCategory] = useState('Rent')
  const [expAmount, setExpAmount] = useState('')
  const [expAccount, setExpAccount] = useState('HDFC Bank')
  const [expPaidTo, setExpPaidTo] = useState('')

  // Refund Form
  const [refBookingId, setRefBookingId] = useState(bookings[0]?.id || '')
  const [refAmount, setRefAmount] = useState('')
  const [refReason, setRefReason] = useState('')

  async function submitFinance(payload: Record<string, unknown>, reset: () => void) {
    const res = await fetch('/api/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      reset()
      router.refresh()
    }
  }

  // Unified Cashbook entries
  const cashbookEntries = [
    ...receipts.map((r) => ({
      id: r.id,
      date: r.receiptDate,
      ref: r.receiptNo,
      type: 'INFLOW',
      party: `${r.customer.name} (${r.booking.bookingRef})`,
      account: r.account,
      method: r.paymentMethod,
      amount: r.amount,
    })),
    ...supplierPayments.map((p) => ({
      id: p.id,
      date: p.paymentDate,
      ref: p.paymentNo,
      type: 'OUTFLOW',
      party: `Supplier: ${p.supplier.name}`,
      account: p.account,
      method: p.paymentMethod,
      amount: -p.amount,
    })),
    ...expenses.map((e) => ({
      id: e.id,
      date: e.expenseDate,
      ref: e.expenseNo,
      type: 'OUTFLOW',
      party: `Expense (${e.category})${e.paidTo ? ` - ${e.paidTo}` : ''}`,
      account: e.paymentAccount,
      method: e.paymentMethod,
      amount: -e.amount,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Finance, Accounting &amp; Cashbook
        </h1>
        <p className="text-sm text-slate-500">
          Manage customer collections, supplier payouts, operating expenses, refunds, and cashbook balances.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'receipts', label: 'Customer Receipts' },
          { id: 'suppliers', label: 'Supplier Bills & Payouts' },
          { id: 'expenses', label: 'Operating Expenses' },
          { id: 'cashbook', label: 'Cashbook Ledger' },
          { id: 'refunds', label: 'Refunds & Credits' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'receipts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitFinance(
                {
                  kind: 'RECEIPT',
                  bookingId: recBookingId,
                  amount: Number(recAmount),
                  paymentMethod: recMethod,
                  account: recAccount,
                },
                () => setRecAmount('')
              )
            }}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
          >
            <h2 className="font-semibold text-slate-900">
              Record Customer Receipt
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Booking
              </label>
              <select
                value={recBookingId}
                onChange={(e) => setRecBookingId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                {bookings.map((b) => {
                  const paid = b.receipts.reduce((s, r) => s + r.amount, 0)
                  const due = Math.max(0, b.totalInvoice - paid)
                  return (
                    <option key={b.id} value={b.id}>
                      {b.bookingRef} • {b.customer.name} (Due:{' '}
                      {formatCurrency(due)})
                    </option>
                  )
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={recAmount}
                onChange={(e) => setRecAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Method
                </label>
                <select
                  value={recMethod}
                  onChange={(e) => setRecMethod(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
                >
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Account
                </label>
                <select
                  value={recAccount}
                  onChange={(e) => setRecAccount(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
                >
                  {ACCOUNT_OPTIONS.map((acc) => (
                    <option key={acc} value={acc}>
                      {acc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
            >
              Save Receipt
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
              Customer Receipts History
            </div>
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Receipt No</th>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Account</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono text-xs font-semibold">
                      {r.receiptNo}
                    </td>
                    <td className="font-mono text-xs">{r.booking.bookingRef}</td>
                    <td className="text-xs font-medium">{r.customer.name}</td>
                    <td className="text-xs text-slate-500">
                      {formatDate(r.receiptDate)}
                    </td>
                    <td className="text-xs">
                      {r.account} ({r.paymentMethod})
                    </td>
                    <td className="text-right font-mono text-xs font-semibold text-sky-700">
                      +{formatCurrency(r.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitFinance(
                {
                  kind: 'SUPPLIER_PAYMENT',
                  supplierId: supId,
                  supplierBillId: supBillId || null,
                  amount: Number(supAmount),
                  account: supAccount,
                },
                () => setSupAmount('')
              )
            }}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
          >
            <h2 className="font-semibold text-slate-900">Pay Supplier</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Supplier
              </label>
              <select
                value={supId}
                onChange={(e) => setSupId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Link to Bill (Optional)
              </label>
              <select
                value={supBillId}
                onChange={(e) => setSupBillId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                <option value="">Advance / General Payment</option>
                {supplierBills
                  .filter((b) => b.status !== 'Paid')
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.billNo} • {b.booking.bookingRef} (
                      {formatCurrency(b.amount)})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={supAmount}
                onChange={(e) => setSupAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Pay From Account
              </label>
              <select
                value={supAccount}
                onChange={(e) => setSupAccount(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                {ACCOUNT_OPTIONS.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              Record Supplier Payment
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
              Supplier Bills &amp; Payouts
            </div>
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Bill No</th>
                  <th>Booking</th>
                  <th>Supplier</th>
                  <th className="text-right">Bill Amount</th>
                  <th className="text-right">Paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {supplierBills.map((b) => {
                  const paid = b.payments.reduce((s, p) => s + p.amount, 0)
                  return (
                    <tr key={b.id}>
                      <td className="font-mono text-xs font-semibold">
                        {b.billNo}
                      </td>
                      <td className="font-mono text-xs">
                        {b.booking.bookingRef}
                      </td>
                      <td className="text-xs font-medium">{b.supplier.name}</td>
                      <td className="text-right font-mono text-xs">
                        {formatCurrency(b.amount)}
                      </td>
                      <td className="text-right font-mono text-xs text-emerald-700">
                        {formatCurrency(paid)}
                      </td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitFinance(
                {
                  kind: 'EXPENSE',
                  category: expCategory,
                  amount: Number(expAmount),
                  paymentAccount: expAccount,
                  paidTo: expPaidTo,
                },
                () => {
                  setExpAmount('')
                  setExpPaidTo('')
                }
              )
            }}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
          >
            <h2 className="font-semibold text-slate-900">Record Expense</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Category
              </label>
              <select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                <option value="Rent">Rent</option>
                <option value="Salary">Salary</option>
                <option value="Marketing">Marketing</option>
                <option value="Utilities">Utilities</option>
                <option value="Software">Software</option>
                <option value="Office">Office</option>
                <option value="Miscellaneous">Miscellaneous</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Paid To
              </label>
              <input
                value={expPaidTo}
                onChange={(e) => setExpPaidTo(e.target.value)}
                placeholder="Vendor / Staff name"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Account
              </label>
              <select
                value={expAccount}
                onChange={(e) => setExpAccount(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                {ACCOUNT_OPTIONS.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              Save Expense
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
              Operating Expenses
            </div>
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Expense No</th>
                  <th>Category</th>
                  <th>Paid To</th>
                  <th>Date</th>
                  <th>Account</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="font-mono text-xs font-semibold">
                      {e.expenseNo}
                    </td>
                    <td className="text-xs font-medium">{e.category}</td>
                    <td className="text-xs text-slate-600">{e.paidTo || '—'}</td>
                    <td className="text-xs text-slate-500">
                      {formatDate(e.expenseDate)}
                    </td>
                    <td className="text-xs">{e.paymentAccount}</td>
                    <td className="text-right font-mono text-xs font-semibold text-rose-600">
                      -{formatCurrency(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'cashbook' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
            Unified Cashbook Ledger
          </div>
          <table className="grid-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Ref</th>
                <th>Description / Party</th>
                <th>Account</th>
                <th>Method</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {cashbookEntries.map((c) => (
                <tr key={`${c.type}-${c.id}`}>
                  <td className="text-xs text-slate-500">{formatDate(c.date)}</td>
                  <td className="font-mono text-xs font-semibold">{c.ref}</td>
                  <td className="text-xs font-medium text-slate-800">{c.party}</td>
                  <td className="text-xs">{c.account}</td>
                  <td className="text-xs text-slate-500">{c.method}</td>
                  <td
                    className={`text-right font-mono text-xs font-semibold ${
                      c.amount >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {c.amount >= 0 ? '+' : ''}
                    {formatCurrency(c.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'refunds' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitFinance(
                {
                  kind: 'REFUND',
                  bookingId: refBookingId,
                  amount: Number(refAmount),
                  reason: refReason,
                },
                () => {
                  setRefAmount('')
                  setRefReason('')
                }
              )
            }}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
          >
            <h2 className="font-semibold text-slate-900">Process Refund</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Booking
              </label>
              <select
                value={refBookingId}
                onChange={(e) => setRefBookingId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              >
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bookingRef} • {b.customer.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Refund Amount
              </label>
              <input
                type="number"
                required
                min="1"
                value={refAmount}
                onChange={(e) => setRefAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Reason
              </label>
              <input
                required
                value={refReason}
                onChange={(e) => setRefReason(e.target.value)}
                placeholder="e.g. Airline cancellation"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Record Refund
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
              Refunds History
            </div>
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Refund No</th>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Reason</th>
                  <th>Date</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {refunds.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono text-xs font-semibold">
                      {r.refundNo}
                    </td>
                    <td className="font-mono text-xs">{r.booking.bookingRef}</td>
                    <td className="text-xs">{r.booking.customer.name}</td>
                    <td className="text-xs text-slate-600">{r.reason}</td>
                    <td className="text-xs text-slate-500">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="text-right font-mono text-xs font-semibold text-rose-600">
                      {formatCurrency(r.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
