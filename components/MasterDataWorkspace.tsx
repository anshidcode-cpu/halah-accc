'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Props = {
  customers: {
    id: string
    name: string
    phone: string
    email: string | null
    language: string
    tags: string | null
  }[]
  agencies: {
    id: string
    name: string
    code: string | null
    contactPerson: string | null
    phone: string | null
    commissionTerms: string | null
  }[]
  suppliers: {
    id: string
    type: string
    name: string
    contact: string | null
    currency: string
  }[]
  masterItems: {
    id: string
    category: string
    name: string
    code: string | null
  }[]
}

export function MasterDataWorkspace({
  customers,
  agencies,
  suppliers,
  masterItems,
}: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<'customers' | 'agencies' | 'suppliers' | 'lists'>(
    'customers'
  )

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [extra, setExtra] = useState('')

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const payload =
      tab === 'customers'
        ? { type: 'CUSTOMER', name, phone, tags: extra }
        : tab === 'agencies'
        ? { type: 'AGENCY', name, phone, code: extra }
        : tab === 'suppliers'
        ? { type: 'SUPPLIER', name, contact: phone, supplierType: extra || 'AIRLINE' }
        : { type: 'MASTER', category: extra || 'AIRLINE', name, code: phone }

    const res = await fetch('/api/master-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      setName('')
      setPhone('')
      setExtra('')
      router.refresh()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          CRM &amp; Reusable Master Data
        </h1>
        <p className="text-sm text-slate-500">
          Single source of truth for customers, partner agencies, suppliers, airlines, and destinations.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'customers', label: `Customers (${customers.length})` },
          { id: 'agencies', label: `Agencies (${agencies.length})` },
          { id: 'suppliers', label: `Suppliers (${suppliers.length})` },
          { id: 'lists', label: `Master Lists (${masterItems.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
        >
          <h2 className="font-semibold text-slate-900">
            Add{' '}
            {tab === 'customers'
              ? 'Customer'
              : tab === 'agencies'
              ? 'Agency'
              : tab === 'suppliers'
              ? 'Supplier'
              : 'Master Item'}
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {tab === 'lists' ? 'Code (e.g. EK, DXB)' : 'Phone / Contact'}
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {tab === 'customers'
                ? 'Tags (e.g. VIP)'
                : tab === 'agencies'
                ? 'Agency Code'
                : tab === 'suppliers'
                ? 'Type (AIRLINE, VISA_PROCESSOR, HOTEL)'
                : 'Category (AIRLINE, AIRPORT, DESTINATION, VISA_TYPE)'}
            </label>
            <input
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
          >
            Save Record
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          {tab === 'customers' && (
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Language</th>
                  <th>Tags</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="font-semibold text-xs">{c.name}</td>
                    <td className="text-xs font-mono">{c.phone}</td>
                    <td className="text-xs">{c.language}</td>
                    <td className="text-xs text-slate-500">{c.tags || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'agencies' && (
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Agency</th>
                  <th>Code</th>
                  <th>Contact</th>
                  <th>Commission Terms</th>
                </tr>
              </thead>
              <tbody>
                {agencies.map((a) => (
                  <tr key={a.id}>
                    <td className="font-semibold text-xs">{a.name}</td>
                    <td className="font-mono text-xs">{a.code || '—'}</td>
                    <td className="text-xs">
                      {a.contactPerson} {a.phone}
                    </td>
                    <td className="text-xs text-slate-500">
                      {a.commissionTerms || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'suppliers' && (
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Type</th>
                  <th>Contact</th>
                  <th>Currency</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td className="font-semibold text-xs">{s.name}</td>
                    <td className="text-xs">{s.type}</td>
                    <td className="text-xs">{s.contact || '—'}</td>
                    <td className="font-mono text-xs">{s.currency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'lists' && (
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Name</th>
                  <th>Code</th>
                </tr>
              </thead>
              <tbody>
                {masterItems.map((m) => (
                  <tr key={m.id}>
                    <td className="text-xs font-semibold text-slate-600">
                      {m.category}
                    </td>
                    <td className="text-xs font-medium">{m.name}</td>
                    <td className="font-mono text-xs">{m.code || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
