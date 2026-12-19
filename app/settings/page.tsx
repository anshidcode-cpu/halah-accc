import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const [users, audits] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Settings, Users &amp; Audit History
        </h1>
        <p className="text-sm text-slate-500">
          Company configuration, role-based access control, and traceable financial audit logs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Company Profile</h2>
          <div className="text-sm space-y-2 text-slate-600">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span>Working Name</span>
              <span className="font-semibold text-slate-900">
                HALAH Tours &amp; Travels
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span>Base Currency</span>
              <span className="font-mono font-semibold text-slate-900">INR</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span>Supported Languages</span>
              <span className="font-medium text-slate-900">
                English (Malayalam-ready)
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span>Database</span>
              <span className="font-mono text-xs text-slate-900">
                SQLite (prisma/dev.db)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
            Users &amp; Roles
          </div>
          <table className="grid-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="text-xs font-semibold">{u.name}</td>
                  <td className="text-xs text-slate-500">{u.email}</td>
                  <td>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100">
                      {u.role}
                    </span>
                  </td>
                  <td className="text-xs text-emerald-700">
                    {u.active ? 'Active' : 'Inactive'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm">
          Audit Log (Recent 30 Actions)
        </div>
        <table className="grid-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {audits.map((a) => (
              <tr key={a.id}>
                <td className="text-xs text-slate-500 whitespace-nowrap">
                  {formatDate(a.createdAt)}
                </td>
                <td>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100">
                    {a.action}
                  </span>
                </td>
                <td className="text-xs font-medium">{a.entity}</td>
                <td className="text-xs text-slate-600">{a.details}</td>
              </tr>
            ))}
            {audits.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-6 text-slate-500">
                  No audit events recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
