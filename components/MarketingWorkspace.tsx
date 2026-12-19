'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/format'

type Props = {
  leads: {
    id: string
    name: string
    phone: string
    service: string
    destination: string | null
    source: string
    status: string
    enquiryDate: string
    campaign: { name: string } | null
  }[]
  campaigns: {
    id: string
    name: string
    channel: string
    budget: number
    actualSpend: number
    startDate: string
    endDate: string
    leads: { status: string }[]
  }[]
}

export function MarketingWorkspace({ leads, campaigns }: Props) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [service, setService] = useState('UMRAH')
  const [source, setSource] = useState('Instagram')
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || '')

  async function addLead(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/master-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'LEAD',
        name,
        phone,
        service,
        source,
        campaignId: campaignId || null,
      }),
    })
    if (res.ok) {
      setName('')
      setPhone('')
      router.refresh()
    }
  }

  async function updateLeadStatus(id: string, status: string) {
    await fetch('/api/master-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'LEAD_STATUS', id, status }),
    })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Marketing Leads &amp; Campaign ROI
        </h1>
        <p className="text-sm text-slate-500">
          Track enquiries, follow-ups, campaign ad spend, and conversion rates.
        </p>
      </div>

      {/* Campaigns Summary */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
          Active &amp; Recent Campaigns
        </div>
        <table className="grid-table">
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Channel</th>
              <th>Dates</th>
              <th className="text-right">Budget</th>
              <th className="text-right">Actual Spend</th>
              <th className="text-right">Leads</th>
              <th className="text-right">Won</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => {
              const wonCount = c.leads.filter((l) => l.status === 'Won').length
              return (
                <tr key={c.id}>
                  <td className="font-semibold text-xs text-slate-800">
                    {c.name}
                  </td>
                  <td className="text-xs">{c.channel}</td>
                  <td className="text-xs text-slate-500">
                    {formatDate(c.startDate)} – {formatDate(c.endDate)}
                  </td>
                  <td className="text-right font-mono text-xs">
                    {formatCurrency(c.budget)}
                  </td>
                  <td className="text-right font-mono text-xs text-amber-700">
                    {formatCurrency(c.actualSpend)}
                  </td>
                  <td className="text-right font-mono text-xs">
                    {c.leads.length}
                  </td>
                  <td className="text-right font-mono text-xs font-semibold text-emerald-700">
                    {wonCount}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Leads Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={addLead}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
        >
          <h2 className="font-semibold text-slate-900">Add New Lead</h2>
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
              Phone
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Service
              </label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
              >
                <option value="TICKET">TICKET</option>
                <option value="VISA">VISA</option>
                <option value="HOLIDAY">HOLIDAY</option>
                <option value="UMRAH">UMRAH</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
              >
                <option value="Walk-in">Walk-in</option>
                <option value="Phone">Phone</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Instagram">Instagram</option>
                <option value="Google Ads">Google Ads</option>
                <option value="Agency">Agency</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Campaign
            </label>
            <select
              value={campaignId}
              onChange={(e) => setCampaignId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
            >
              <option value="">None</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
          >
            Save Lead
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
            Enquiries &amp; Follow-up Pipeline
          </div>
          <table className="grid-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Service</th>
                <th>Source / Campaign</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>
                    <div className="text-xs font-semibold text-slate-800">
                      {l.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{l.phone}</div>
                  </td>
                  <td>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100">
                      {l.service}
                    </span>
                  </td>
                  <td className="text-xs text-slate-600">
                    {l.source}
                    {l.campaign ? ` • ${l.campaign.name}` : ''}
                  </td>
                  <td className="text-xs text-slate-500">
                    {formatDate(l.enquiryDate)}
                  </td>
                  <td>
                    <select
                      value={l.status}
                      onChange={(e) => updateLeadStatus(l.id, e.target.value)}
                      className="text-xs px-2 py-1 rounded border border-slate-200 bg-white"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Won">Won</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
