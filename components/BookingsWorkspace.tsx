'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Search,
  Download,
  Sparkles,
  Check,
  X,
  Plane,
  TrainFront,
  Bus,
  FileCheck2,
  Palmtree,
  MoonStar,
  Calculator,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/format'
import { calculateBookingFinancials } from '@/lib/finance'
import {
  WORLD_AIRLINES,
  WORLD_AIRPORTS,
  DEFAULT_VISA_TYPES,
  INDIAN_RAILWAY_STATIONS,
  POPULAR_TRAINS,
  POPULAR_BUS_OPERATORS,
  BUS_CITIES,
} from '@/lib/airlines'

type BookingRow = {
  id: string
  bookingRef: string
  serviceType: string
  bookingDate: string
  status: string
  sellingPrice: number
  discount: number
  serviceFee: number
  otherCharge: number
  totalInvoice: number
  supplierCostTotal: number
  directExpense: number
  grossProfit: number
  currency: string
  customer: { id: string; name: string; phone: string }
  agency: { id: string; name: string } | null
  ticketDetail: {
    airline: string
    pnr: string
    origin: string
    destination: string
    passengerName: string
  } | null
  visaDetail: {
    applicantName: string
    country: string
    visaType: string
    visaStatus: string
  } | null
  holidayDetail: {
    packageName: string
    destination: string
  } | null
  umrahDetail: {
    groupName: string
    packageName: string
    pilgrimCount: number
  } | null
  receipts: { amount: number }[]
  supplierPayments: { amount: number }[]
}

type Props = {
  initialBookings: BookingRow[]
  customers: { id: string; name: string; phone: string }[]
  agencies: { id: string; name: string }[]
  suppliers: { id: string; name: string; type: string }[]
  masterData: { id: string; category: string; name: string; code: string | null }[]
  initialService: string
  openNewModal: boolean
}

const SERVICE_OPTIONS = [
  {
    id: 'TICKET',
    label: 'Flight Ticket',
    icon: Plane,
    activeClass: 'border-sky-500 bg-sky-50/80 text-sky-900 ring-2 ring-sky-500/20',
    iconClass: 'text-sky-600',
  },
  {
    id: 'TRAIN',
    label: 'Train Ticket',
    icon: TrainFront,
    activeClass:
      'border-cyan-500 bg-cyan-50/80 text-cyan-900 ring-2 ring-cyan-500/20',
    iconClass: 'text-cyan-600',
  },
  {
    id: 'BUS',
    label: 'Bus Ticket',
    icon: Bus,
    activeClass:
      'border-orange-500 bg-orange-50/80 text-orange-900 ring-2 ring-orange-500/20',
    iconClass: 'text-orange-600',
  },
  {
    id: 'VISA',
    label: 'Visa Service',
    icon: FileCheck2,
    activeClass:
      'border-violet-500 bg-violet-50/80 text-violet-900 ring-2 ring-violet-500/20',
    iconClass: 'text-violet-600',
  },
  {
    id: 'HOLIDAY',
    label: 'Holiday Package',
    icon: Palmtree,
    activeClass:
      'border-amber-500 bg-amber-50/80 text-amber-900 ring-2 ring-amber-500/20',
    iconClass: 'text-amber-600',
  },
  {
    id: 'UMRAH',
    label: 'Umrah Operation',
    icon: MoonStar,
    activeClass:
      'border-brand-500 bg-brand-50/80 text-brand-900 ring-2 ring-brand-500/20',
    iconClass: 'text-brand-600',
  },
]

export function BookingsWorkspace({
  initialBookings,
  customers: initialCustomers,
  suppliers: initialSuppliers,
  masterData,
  initialService,
  openNewModal,
}: Props) {
  const router = useRouter()
  const [bookings, setBookings] = useState<BookingRow[]>(initialBookings)
  const [customers, setCustomers] = useState(initialCustomers)
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [serviceFilter, setServiceFilter] = useState(initialService || 'ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [showNew, setShowNew] = useState(openNewModal)
  const [savingId, setSavingId] = useState<string | null>(null)

  const [newCustMode, setNewCustMode] = useState(false)
  const [newCustName, setNewCustName] = useState('')
  const [newCustPhone, setNewCustPhone] = useState('')

  const [newSupMode, setNewSupMode] = useState(false)
  const [newSupName, setNewSupName] = useState('')

  const [draftText, setDraftText] = useState('')
  const [draftNotice, setDraftNotice] = useState('')

  const [form, setForm] = useState({
    serviceType:
      initialService && initialService !== 'ALL' ? initialService : 'TICKET',
    customerId: initialCustomers[0]?.id || '',
    agencyId: '',
    supplierId: suppliers[0]?.id || '',
    sellingPrice: 0,
    discount: 0,
    serviceFee: 0,
    otherCharge: 0,
    supplierCostTotal: 0,
    directExpense: 0,
    airline: 'Emirates',
    busType: 'KSRTC' as 'KSRTC' | 'Private',
    pnr: '',
    ticketNumber: '',
    origin: 'CCJ',
    destination: 'DXB',
    departureDate: new Date().toISOString().slice(0, 10),
    passengerName: '',
    applicantName: '',
    country: 'UAE',
    visaType: 'Tourist 30 Days',
    packageName: 'Dubai Wonder 5N/6D',
    holidayDestination: 'Dubai, UAE',
    groupName: 'Umrah Batch 2026',
    umrahPackage: 'Premium Umrah Group',
    pilgrimCount: 1,
    hotelMakkah: '',
    hotelMadinah: '',
  })

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (serviceFilter !== 'ALL' && b.serviceType !== serviceFilter) return false
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchRef = b.bookingRef.toLowerCase().includes(q)
        const matchCust = b.customer.name.toLowerCase().includes(q)
        const matchPnr = b.ticketDetail?.pnr?.toLowerCase().includes(q)
        if (!matchRef && !matchCust && !matchPnr) return false
      }
      return true
    })
  }, [bookings, serviceFilter, statusFilter, search])

  const previewFin = useMemo(
    () =>
      calculateBookingFinancials({
        sellingPrice: Number(form.sellingPrice),
        discount: Number(form.discount),
        serviceFee: Number(form.serviceFee),
        otherCharge: Number(form.otherCharge),
        supplierCostTotal: Number(form.supplierCostTotal),
        directExpense: Number(form.directExpense),
      }),
    [form]
  )

  async function refreshBookings() {
    const res = await fetch('/api/bookings')
    if (res.ok) {
      setBookings(await res.json())
    }
    router.refresh()
  }

  async function handleInlineUpdate(
    id: string,
    patch: { status?: string; sellingPrice?: number; supplierCostTotal?: number }
  ) {
    setSavingId(id)
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      if (res.ok) {
        await refreshBookings()
      }
    } finally {
      setSavingId(null)
    }
  }

  async function handleQuickAddCustomer() {
    if (!newCustName.trim() || !newCustPhone.trim()) return
    const res = await fetch('/api/master-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'CUSTOMER',
        name: newCustName.trim(),
        phone: newCustPhone.trim(),
      }),
    })
    if (res.ok) {
      const created = await res.json()
      setCustomers((prev) => [created, ...prev])
      setForm((f) => ({ ...f, customerId: created.id }))
      setNewCustMode(false)
      setNewCustName('')
      setNewCustPhone('')
    }
  }

  async function handleQuickAddSupplier() {
    if (!newSupName.trim()) return
    const res = await fetch('/api/master-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'SUPPLIER',
        name: newSupName.trim(),
        supplierType: form.serviceType === 'VISA' ? 'VISA_PROCESSOR' : 'AIRLINE',
      }),
    })
    if (res.ok) {
      const created = await res.json()
      setSuppliers((prev) => [...prev, created])
      setForm((f) => ({ ...f, supplierId: created.id }))
      setNewSupMode(false)
      setNewSupName('')
    }
  }

  function applyDraftParser() {
    if (!draftText.trim()) return
    const text = draftText.trim()
    const lower = text.toLowerCase()
    let serviceType = form.serviceType
    if (lower.includes('visa')) serviceType = 'VISA'
    else if (lower.includes('umrah')) serviceType = 'UMRAH'
    else if (lower.includes('train') || lower.includes('irctc'))
      serviceType = 'TRAIN'
    else if (lower.includes('bus') || lower.includes('ksrtc'))
      serviceType = 'BUS'
    else if (lower.includes('holiday') || lower.includes('package'))
      serviceType = 'HOLIDAY'
    else if (lower.includes('ticket') || lower.includes('flight'))
      serviceType = 'TICKET'

    const nums = text.match(/\d{3,7}/g)?.map(Number) || []
    const sellingPrice = nums[0] ?? form.sellingPrice
    const supplierCostTotal = nums[1] ?? form.supplierCostTotal

    const matchedCustomer = customers.find((c) =>
      lower.includes(c.name.toLowerCase())
    )

    setForm((f) => ({
      ...f,
      serviceType,
      customerId: matchedCustomer ? matchedCustomer.id : f.customerId,
      sellingPrice,
      supplierCostTotal,
    }))
    setDraftNotice(
      'Draft parsed into fields below. Review and confirm before saving.'
    )
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault()
    const detail =
      form.serviceType === 'TICKET' ||
      form.serviceType === 'TRAIN' ||
      form.serviceType === 'BUS'
        ? {
            airline:
              form.serviceType === 'TICKET'
                ? form.airline
                : form.serviceType === 'TRAIN'
                ? form.airline === 'Emirates'
                  ? 'Indian Railways'
                  : form.airline
                : form.airline === 'Emirates'
                ? form.busType === 'KSRTC'
                  ? 'KSRTC Swift'
                  : 'Private Bus'
                : form.airline,
            travelClass: form.serviceType === 'BUS' ? form.busType : 'Standard',
            pnr: form.pnr || 'PENDING',
            ticketNumber: form.ticketNumber || 'PENDING',
            origin: form.origin,
            destination: form.destination,
            departureDate: form.departureDate,
            passengerName: form.passengerName || 'Primary Passenger',
          }
        : form.serviceType === 'VISA'
        ? {
            applicantName: form.applicantName || 'Primary Applicant',
            country: form.country,
            visaType: form.visaType,
          }
        : form.serviceType === 'HOLIDAY'
        ? {
            packageName: form.packageName,
            destination: form.holidayDestination,
            startDate: form.departureDate,
            endDate: form.departureDate,
          }
        : {
            groupName: form.groupName,
            packageName: form.umrahPackage,
            pilgrimCount: Number(form.pilgrimCount) || 1,
            departureDate: form.departureDate,
            returnDate: form.departureDate,
            hotelMakkah: form.hotelMakkah,
            hotelMadinah: form.hotelMadinah,
          }

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceType: form.serviceType,
        customerId: form.customerId,
        agencyId: form.agencyId || null,
        supplierId: form.supplierId || null,
        sellingPrice: Number(form.sellingPrice),
        discount: Number(form.discount),
        serviceFee: Number(form.serviceFee),
        otherCharge: Number(form.otherCharge),
        supplierCostTotal: Number(form.supplierCostTotal),
        directExpense: Number(form.directExpense),
        detail,
      }),
    })

    if (res.ok) {
      setShowNew(false)
      setDraftText('')
      setDraftNotice('')
      await refreshBookings()
    }
  }

  function exportCsv() {
    const headers = [
      'Ref',
      'Service',
      'Date',
      'Customer',
      'Invoice',
      'SupplierCost',
      'GrossProfit',
      'Collected',
      'Status',
    ]
    const rows = filtered.map((b) => {
      const collected = b.receipts.reduce((s, r) => s + r.amount, 0)
      return [
        b.bookingRef,
        b.serviceType,
        b.bookingDate.slice(0, 10),
        `"${b.customer.name}"`,
        b.totalInvoice,
        b.supplierCostTotal,
        b.grossProfit,
        collected,
        b.status,
      ].join(',')
    })
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `int-travels-bookings-${serviceFilter.toLowerCase()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const airlines = useMemo(() => {
    const dbAirlines = masterData
      .filter((m) => m.category === 'AIRLINE')
      .map((m) => ({ name: m.name, code: m.code || '' }))
    const seen = new Set(dbAirlines.map((a) => a.name.toLowerCase()))
    const merged = [...dbAirlines]
    for (const w of WORLD_AIRLINES) {
      if (!seen.has(w.name.toLowerCase())) {
        merged.push(w)
        seen.add(w.name.toLowerCase())
      }
    }
    return merged
  }, [masterData])

  const airports = useMemo(() => {
    const dbAirports = masterData
      .filter((m) => m.category === 'AIRPORT' && m.code)
      .map((m) => ({ code: m.code as string, city: m.name }))
    const seen = new Set(dbAirports.map((a) => a.code.toUpperCase()))
    const merged = [...dbAirports]
    for (const w of WORLD_AIRPORTS) {
      if (!seen.has(w.code.toUpperCase())) {
        merged.push(w)
        seen.add(w.code.toUpperCase())
      }
    }
    return merged
  }, [masterData])

  const visaTypes = useMemo(() => {
    const dbVisas = masterData
      .filter((m) => m.category === 'VISA_TYPE')
      .map((m) => m.name)
    const seen = new Set(dbVisas.map((v) => v.toLowerCase()))
    const merged = [...dbVisas]
    for (const v of DEFAULT_VISA_TYPES) {
      if (!seen.has(v.toLowerCase())) {
        merged.push(v)
        seen.add(v.toLowerCase())
      }
    }
    return merged
  }, [masterData])

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Bookings &amp; Fast-Entry Grid
          </h1>
          <p className="text-sm text-slate-500">
            Inline spreadsheet editing with automatic invoice, supplier cost, and gross profit calculation.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-card transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export CSV
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-teal-600 hover:from-brand-700 hover:to-teal-700 text-white text-xs font-semibold shadow-sm shadow-brand-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </button>
        </div>
      </div>

      {/* Modern Filter Pill Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl">
          {['ALL', 'TICKET', 'TRAIN', 'BUS', 'VISA', 'HOLIDAY', 'UMRAH'].map((tab) => (
            <button
              key={tab}
              onClick={() => setServiceFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                serviceFilter === tab
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL' ? 'All Services' : tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, customer, PNR..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 w-56 transition-all"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            <option value="ALL">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Draft">Draft</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="grid-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Service</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Service Details</th>
                <th className="text-right">Selling</th>
                <th className="text-right">Invoice</th>
                <th className="text-right">Cost</th>
                <th className="text-right">Gross Profit</th>
                <th className="text-right">Collected</th>
                <th className="text-right">Receivable</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const collected = b.receipts.reduce((s, r) => s + r.amount, 0)
                const receivable = Math.max(0, b.totalInvoice - collected)
                const detailLabel = b.ticketDetail
                  ? `${b.ticketDetail.airline} • ${b.ticketDetail.origin}-${b.ticketDetail.destination} (${b.ticketDetail.pnr})`
                  : b.visaDetail
                  ? `${b.visaDetail.country} • ${b.visaDetail.visaType} (${b.visaDetail.applicantName})`
                  : b.holidayDetail
                  ? `${b.holidayDetail.packageName} (${b.holidayDetail.destination})`
                  : b.umrahDetail
                  ? `${b.umrahDetail.groupName} (${b.umrahDetail.pilgrimCount} pax)`
                  : '—'

                return (
                  <tr key={b.id}>
                    <td className="font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {b.bookingRef}
                    </td>
                    <td>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {b.serviceType}
                      </span>
                    </td>
                    <td className="text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(b.bookingDate)}
                    </td>
                    <td>
                      <div className="font-semibold text-slate-800 text-xs">
                        {b.customer.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {b.customer.phone}
                      </div>
                    </td>
                    <td className="text-xs text-slate-600 max-w-xs truncate">
                      {detailLabel}
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs">
                      <input
                        type="number"
                        defaultValue={b.sellingPrice}
                        onBlur={(e) => {
                          const val = Number(e.target.value)
                          if (val !== b.sellingPrice) {
                            handleInlineUpdate(b.id, { sellingPrice: val })
                          }
                        }}
                        className="w-24 text-right px-2 py-1 border border-transparent hover:border-slate-200 focus:border-brand-500 rounded-lg bg-transparent font-mono"
                      />
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs font-semibold">
                      {formatCurrency(b.totalInvoice)}
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs">
                      <input
                        type="number"
                        defaultValue={b.supplierCostTotal}
                        onBlur={(e) => {
                          const val = Number(e.target.value)
                          if (val !== b.supplierCostTotal) {
                            handleInlineUpdate(b.id, { supplierCostTotal: val })
                          }
                        }}
                        className="w-24 text-right px-2 py-1 border border-transparent hover:border-slate-200 focus:border-brand-500 rounded-lg bg-transparent font-mono text-slate-600"
                      />
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs font-bold text-brand-700">
                      {formatCurrency(b.grossProfit)}
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs text-sky-700 font-medium">
                      {formatCurrency(collected)}
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs text-amber-700 font-medium">
                      {formatCurrency(receivable)}
                    </td>
                    <td>
                      <select
                        value={b.status}
                        disabled={savingId === b.id}
                        onChange={(e) =>
                          handleInlineUpdate(b.id, { status: e.target.value })
                        }
                        className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-medium"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={12} className="text-center py-12 text-slate-500">
                    <p className="text-sm font-medium text-slate-700">
                      No matching bookings found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Click &ldquo;New Booking&rdquo; above to add a ticket, visa, holiday, or Umrah booking.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modern Fast-Entry New Booking Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/80 max-w-4xl w-full max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-10 rounded-t-3xl">
              <div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Create New Booking
                </h2>
                <p className="text-xs text-slate-500">
                  Select service, enter passenger &amp; supplier details, and verify live margin.
                </p>
              </div>
              <button
                onClick={() => setShowNew(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="p-7 space-y-6">
              {/* Visual Service Selector Cards */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  1. Choose Service Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {SERVICE_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const active = form.serviceType === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, serviceType: opt.id })
                        }
                        className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                          active
                            ? opt.activeClass
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            active ? opt.iconClass : 'text-slate-400'
                          }`}
                        />
                        <span className="text-xs font-bold">{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Voice / Quick Draft Parser */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-50 to-brand-50/40 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    Smart Draft Parser (Review-only)
                  </span>
                  <button
                    type="button"
                    onClick={applyDraftParser}
                    className="text-[11px] px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors"
                  >
                    Auto-fill Draft
                  </button>
                </div>
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder='Type or paste quick note, e.g. "Ticket Mohammed Ali 28500 cost 25000"'
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
                {draftNotice && (
                  <p className="text-[11px] text-brand-700 font-semibold">
                    {draftNotice}
                  </p>
                )}
              </div>

              {/* Two-Column Core & Financial Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Party & Service Details */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Customer
                        </label>
                        <button
                          type="button"
                          onClick={() => setNewCustMode(!newCustMode)}
                          className="text-[11px] text-brand-600 hover:text-brand-700 font-semibold"
                        >
                          {newCustMode ? 'Cancel' : '+ Quick Add'}
                        </button>
                      </div>
                      {newCustMode ? (
                        <div className="flex gap-1.5">
                          <input
                            placeholder="Name"
                            value={newCustName}
                            onChange={(e) => setNewCustName(e.target.value)}
                            className="w-1/2 px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
                          />
                          <input
                            placeholder="Phone"
                            value={newCustPhone}
                            onChange={(e) => setNewCustPhone(e.target.value)}
                            className="w-1/2 px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={handleQuickAddCustomer}
                            className="px-2.5 bg-brand-600 text-white rounded-xl"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <select
                          value={form.customerId}
                          onChange={(e) =>
                            setForm({ ...form, customerId: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
                        >
                          {customers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.phone})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Supplier
                        </label>
                        <button
                          type="button"
                          onClick={() => setNewSupMode(!newSupMode)}
                          className="text-[11px] text-brand-600 hover:text-brand-700 font-semibold"
                        >
                          {newSupMode ? 'Cancel' : '+ Quick Add'}
                        </button>
                      </div>
                      {newSupMode ? (
                        <div className="flex gap-1.5">
                          <input
                            placeholder="Supplier name (e.g. Akbar Travels)"
                            value={newSupName}
                            onChange={(e) => setNewSupName(e.target.value)}
                            className="flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={handleQuickAddSupplier}
                            className="px-2.5 bg-brand-600 text-white rounded-xl"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <select
                          value={form.supplierId}
                          onChange={(e) =>
                            setForm({ ...form, supplierId: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
                        >
                          <option value="">Direct (No Supplier)</option>
                          {suppliers.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Service-Specific Fields */}
                  {(form.serviceType === 'TICKET' ||
                    form.serviceType === 'TRAIN' ||
                    form.serviceType === 'BUS') && (
                    <div className="grid grid-cols-2 gap-3 p-4 bg-sky-50/50 rounded-2xl border border-sky-200/60">
                      {form.serviceType === 'BUS' && (
                        <div className="col-span-2 flex items-center gap-4 pb-2 border-b border-sky-200/60">
                          <span className="text-[11px] font-semibold text-slate-600">
                            Bus Type:
                          </span>
                          {(['KSRTC', 'Private'] as const).map((type) => (
                            <label
                              key={type}
                              className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-800"
                            >
                              <input
                                type="radio"
                                name="busType"
                                value={type}
                                checked={form.busType === type}
                                onChange={() =>
                                  setForm({
                                    ...form,
                                    busType: type,
                                    airline:
                                      type === 'KSRTC'
                                        ? 'KSRTC Swift'
                                        : 'Private Bus',
                                  })
                                }
                                className="accent-brand-600 w-3.5 h-3.5"
                              />
                              {type}
                            </label>
                          ))}
                        </div>
                      )}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {form.serviceType === 'TRAIN'
                            ? 'Train Name / Operator'
                            : form.serviceType === 'BUS'
                            ? 'Bus Operator'
                            : 'Airline'}
                        </label>
                        {form.serviceType === 'TICKET' ? (
                          <>
                            <input
                              list="airlines-list"
                              value={form.airline}
                              onChange={(e) =>
                                setForm({ ...form, airline: e.target.value })
                              }
                              placeholder="Type or select airline..."
                              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                            />
                            <datalist id="airlines-list">
                              {airlines.map((a) => (
                                <option key={a.name} value={a.name}>
                                  {a.code ? `${a.name} (${a.code})` : a.name}
                                </option>
                              ))}
                            </datalist>
                          </>
                        ) : (
                          <>
                            <input
                              list={
                                form.serviceType === 'TRAIN'
                                  ? 'trains-list'
                                  : 'bus-operators-list'
                              }
                              value={
                                form.airline === 'Emirates'
                                  ? form.serviceType === 'TRAIN'
                                    ? 'Vande Bharat Express'
                                    : 'KSRTC Swift'
                                  : form.airline
                              }
                              onChange={(e) =>
                                setForm({ ...form, airline: e.target.value })
                              }
                              placeholder={
                                form.serviceType === 'TRAIN'
                                  ? 'Select or type train name...'
                                  : 'Select or type bus operator...'
                              }
                              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                            />
                            <datalist id="trains-list">
                              {POPULAR_TRAINS.map((t) => (
                                <option key={t} value={t} />
                              ))}
                            </datalist>
                            <datalist id="bus-operators-list">
                              {POPULAR_BUS_OPERATORS.map((b) => (
                                <option key={b} value={b} />
                              ))}
                            </datalist>
                          </>
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          PNR / Ticket No
                        </label>
                        <input
                          value={form.pnr}
                          onChange={(e) =>
                            setForm({ ...form, pnr: e.target.value })
                          }
                          placeholder="e.g. X7K9PQ"
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {form.serviceType === 'TICKET'
                            ? 'Origin'
                            : 'Boarding From'}
                        </label>
                        <input
                          list={
                            form.serviceType === 'TICKET'
                              ? 'airports-list'
                              : form.serviceType === 'TRAIN'
                              ? 'stations-list'
                              : 'bus-cities-list'
                          }
                          value={form.origin}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              origin:
                                form.serviceType === 'BUS'
                                  ? e.target.value
                                  : e.target.value.toUpperCase(),
                            })
                          }
                          placeholder={
                            form.serviceType === 'TICKET'
                              ? 'e.g. CCJ'
                              : form.serviceType === 'TRAIN'
                              ? 'e.g. CLT (Kozhikode)'
                              : 'e.g. Kozhikode'
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {form.serviceType === 'TICKET'
                            ? 'Destination'
                            : 'Drop / To'}
                        </label>
                        <input
                          list={
                            form.serviceType === 'TICKET'
                              ? 'airports-list'
                              : form.serviceType === 'TRAIN'
                              ? 'stations-list'
                              : 'bus-cities-list'
                          }
                          value={form.destination}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              destination:
                                form.serviceType === 'BUS'
                                  ? e.target.value
                                  : e.target.value.toUpperCase(),
                            })
                          }
                          placeholder={
                            form.serviceType === 'TICKET'
                              ? 'e.g. DXB'
                              : form.serviceType === 'TRAIN'
                              ? 'e.g. ERS (Ernakulam)'
                              : 'e.g. Kochi'
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-mono"
                        />
                      </div>
                      <datalist id="airports-list">
                        {airports.map((ap) => (
                          <option key={ap.code} value={ap.code}>
                            {ap.code} — {ap.city}
                          </option>
                        ))}
                      </datalist>
                      <datalist id="stations-list">
                        {INDIAN_RAILWAY_STATIONS.map((st) => (
                          <option key={st.code} value={st.code}>
                            {st.code} — {st.name}
                          </option>
                        ))}
                      </datalist>
                      <datalist id="bus-cities-list">
                        {BUS_CITIES.map((city) => (
                          <option key={city} value={city} />
                        ))}
                      </datalist>
                    </div>
                  )}

                  {form.serviceType === 'VISA' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-violet-50/50 rounded-2xl border border-violet-200/60">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Applicant Name
                        </label>
                        <input
                          value={form.applicantName}
                          onChange={(e) =>
                            setForm({ ...form, applicantName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Country
                        </label>
                        <input
                          value={form.country}
                          onChange={(e) =>
                            setForm({ ...form, country: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Visa Type
                        </label>
                        <select
                          value={form.visaType}
                          onChange={(e) =>
                            setForm({ ...form, visaType: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        >
                          {visaTypes.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {form.serviceType === 'HOLIDAY' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-amber-50/50 rounded-2xl border border-amber-200/60">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Package Name
                        </label>
                        <input
                          value={form.packageName}
                          onChange={(e) =>
                            setForm({ ...form, packageName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Destination
                        </label>
                        <input
                          value={form.holidayDestination}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              holidayDestination: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  )}

                  {form.serviceType === 'UMRAH' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-brand-50/50 rounded-2xl border border-brand-200/60">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Group Name
                        </label>
                        <input
                          value={form.groupName}
                          onChange={(e) =>
                            setForm({ ...form, groupName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Pilgrims
                        </label>
                        <input
                          type="number"
                          value={form.pilgrimCount}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              pilgrimCount: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Makkah Hotel
                        </label>
                        <input
                          value={form.hotelMakkah}
                          onChange={(e) =>
                            setForm({ ...form, hotelMakkah: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Financial Calculator Box */}
                <div className="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200/80 p-4 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                      <Calculator className="w-4 h-4 text-brand-600" />
                      Pricing &amp; Margin Breakdown
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Selling Price
                        </label>
                        <input
                          type="number"
                          required
                          value={form.sellingPrice}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              sellingPrice: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Supplier Cost
                        </label>
                        <input
                          type="number"
                          required
                          value={form.supplierCostTotal}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              supplierCostTotal: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Service Fee
                        </label>
                        <input
                          type="number"
                          value={form.serviceFee}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              serviceFee: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Discount
                        </label>
                        <input
                          type="number"
                          value={form.discount}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              discount: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Agent / Referral Commission (Deducted from Profit)
                        </label>
                        <input
                          type="number"
                          value={form.directExpense}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              directExpense: Number(e.target.value),
                            })
                          }
                          placeholder="0"
                          className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dark Live Profit Card */}
                  <div className="p-4 rounded-2xl bg-[#0b1120] text-white space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Invoice Total</span>
                      <span className="font-mono font-semibold">
                        {formatCurrency(previewFin.totalInvoice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Supplier &amp; Direct Cost</span>
                      <span className="font-mono text-amber-300">
                        {formatCurrency(
                          previewFin.supplierCostTotal + previewFin.directExpense
                        )}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">
                          Gross Profit ({previewFin.marginPercent}%)
                        </div>
                        <div className="text-lg font-bold font-mono text-brand-400">
                          {formatCurrency(previewFin.grossProfit)}
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-lg shadow-brand-500/20 transition-all"
                      >
                        Save &amp; Invoice
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
