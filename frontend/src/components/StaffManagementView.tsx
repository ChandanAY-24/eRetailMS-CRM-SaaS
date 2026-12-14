import { useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { STORE_HOLIDAYS } from '../data/mockRmsData';
import { StaffTargetBarChart } from './AnalyticsCharts';
import { RoleAvatar, inferRolePortalFromTitle } from './RoleAvatar';
import type { LeaveRequest, NotificationItem, StaffMember, Tenant } from '../types/rms';

export function StaffManagementView({
  tenant,
  staff,
  leaves,
  onAddStaff,
  onUpdateStaff,
  onLeaveDecision,
  onNotify,
}: {
  tenant: Tenant;
  staff: StaffMember[];
  leaves: LeaveRequest[];
  onAddStaff: (member: Omit<StaffMember, 'id' | 'tenantId' | 'empCode'>) => void;
  onUpdateStaff: (id: string, patch: Partial<StaffMember>, auditMsg?: string) => void;
  onLeaveDecision: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  onNotify: (title: string, message: string, channel: NotificationItem['channel'], severity: NotificationItem['severity']) => void;
}) {
  const [tab, setTab] = useState<'directory' | 'attendance' | 'leave' | 'targets'>('directory');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Sales Executive');
  const [newDept, setNewDept] = useState<StaffMember['department']>('POS & Billing');
  const [newStore, setNewStore] = useState('Store A — Flagship');
  const [newTarget, setNewTarget] = useState('200000');

  const scopedStaff = staff.filter((s) => s.tenantId === tenant.id);
  const filteredStaff = scopedStaff.filter(
    (s) =>
      (deptFilter === 'ALL' || s.department === deptFilter) &&
      (s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.empCode.toLowerCase().includes(search.toLowerCase()) ||
        s.store.toLowerCase().includes(search.toLowerCase())),
  );
  const scopedLeaves = leaves.filter((l) => l.tenantId === tenant.id);

  const activeCount = scopedStaff.filter((s) => s.accessStatus === 'ACTIVE').length;
  const checkedInCount = scopedStaff.filter((s) => s.checkedIn && s.accessStatus === 'ACTIVE').length;
  const pendingLeaves = scopedLeaves.filter((l) => l.status === 'PENDING').length;
  const avgAttainment = scopedStaff.length
    ? Math.round(
        scopedStaff.reduce((acc, s) => acc + (s.achievedSalesInr / Math.max(1, s.monthlyTargetInr)) * 100, 0) /
          scopedStaff.length,
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Active Staff ({tenant.name})</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-zinc-950">{activeCount}</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">{scopedStaff.length} total records</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Checked-In Today</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-700">
            {checkedInCount} / {activeCount}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Live store attendance</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Pending Leave Requests</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-amber-700">{pendingLeaves}</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Awaiting manager decision</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Avg Target Attainment</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-zinc-950">{avgAttainment}%</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Sales &amp; POS commissions</p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3" role="tablist">
        {[
          { id: 'directory', label: 'Staff Directory & Onboarding' },
          { id: 'attendance', label: 'Attendance & Shift Roster' },
          { id: 'leave', label: `Leave & Holiday Calendar (${pendingLeaves})` },
          { id: 'targets', label: 'Targets, Commissions & Training' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[40px] rounded px-3.5 py-2 text-xs font-medium transition-colors ${
              tab === t.id ? 'bg-zinc-900 text-white' : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Directory & Onboarding */}
      {tab === 'directory' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              onAddStaff({
                name: newName.trim(),
                role: newRole,
                department: newDept,
                store: newStore,
                shift: 'Morning (09:30–18:30)',
                checkedIn: false,
                overtimeHours: 0,
                monthlyTargetInr: Number(newTarget) || 200000,
                achievedSalesInr: 0,
                commissionInr: 0,
                trainingStatus: 'In Progress',
                accessStatus: 'ACTIVE',
              });
              onNotify('Staff Onboarded', `${newName.trim()} added to ${newStore} (${newRole}).`, 'In-App', 'info');
              setNewName('');
            }}
            className="rounded border border-zinc-200 bg-white p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-zinc-900" />
              <h3 className="text-sm font-semibold text-zinc-950">Onboard Staff Member</h3>
            </div>
            <input
              type="text"
              placeholder="Full Name *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="h-10 w-full rounded border border-zinc-300 px-3 text-xs"
            />
            <input
              type="text"
              placeholder="Designation / Role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="h-10 w-full rounded border border-zinc-300 px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value as StaffMember['department'])}
                className="h-10 rounded border border-zinc-300 bg-white px-2 text-xs"
              >
                <option value="POS & Billing">POS &amp; Billing</option>
                <option value="Store Ops">Store Ops</option>
                <option value="Inventory">Inventory</option>
                <option value="Finance">Finance</option>
                <option value="HR">HR</option>
              </select>
              <input
                type="text"
                value={newStore}
                onChange={(e) => setNewStore(e.target.value)}
                placeholder="Store"
                className="h-10 rounded border border-zinc-300 px-2.5 text-xs"
              />
            </div>
            <input
              type="number"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder="Monthly Target (₹)"
              className="h-10 w-full rounded border border-zinc-300 px-3 font-mono-num text-xs"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              <span>Onboard &amp; Grant Access</span>
            </button>
          </form>

          <div className="rounded border border-zinc-200 bg-white p-5 lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-zinc-900" />
                <h3 className="text-sm font-semibold text-zinc-950">Employee Directory &amp; Access Lifecycle</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search name, code, store..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-9 rounded border border-zinc-300 pl-8 pr-3 text-xs"
                  />
                </div>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="h-9 rounded border border-zinc-300 bg-white px-2.5 text-xs"
                >
                  <option value="ALL">All Depts</option>
                  <option value="Store Ops">Store Ops</option>
                  <option value="POS & Billing">POS &amp; Billing</option>
                  <option value="Inventory">Inventory</option>
                  <option value="Finance">Finance</option>
                  <option value="HR">HR</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-zinc-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
                  <tr>
                    <th className="px-3 py-2">Emp</th>
                    <th className="px-3 py-2">Role &amp; Dept</th>
                    <th className="px-3 py-2">Store</th>
                    <th className="px-3 py-2">Access</th>
                    <th className="px-3 py-2">Lifecycle Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredStaff.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <RoleAvatar
                            portalId={inferRolePortalFromTitle(s.role)}
                            nameOverride={s.name}
                            roleOverride={s.role}
                            size="sm"
                          />
                          <div>
                            <div className="font-semibold text-zinc-950">{s.name}</div>
                            <div className="font-mono-num text-[11px] text-zinc-500">{s.empCode}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div>{s.role}</div>
                        <div className="text-[11px] text-zinc-500">{s.department}</div>
                      </td>
                      <td className="px-3 py-2.5 text-zinc-700">{s.store}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                            s.accessStatus === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700'
                              : s.accessStatus === 'SUSPENDED'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {s.accessStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            const next = s.accessStatus === 'ACTIVE' ? 'REVOKED' : 'ACTIVE';
                            onUpdateStaff(s.id, { accessStatus: next }, `${s.empCode} access -> ${next}`);
                          }}
                          className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                            s.accessStatus === 'ACTIVE'
                              ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {s.accessStatus === 'ACTIVE' ? 'Revoke Access' : 'Restore Access'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Attendance & Shift Roster */}
      {tab === 'attendance' && (
        <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-zinc-900" />
            <h3 className="text-sm font-semibold text-zinc-950">Daily Attendance, Overtime &amp; Shift Roster</h3>
          </div>
          <div className="overflow-x-auto rounded border border-zinc-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
                <tr>
                  <th className="px-3 py-2">Staff</th>
                  <th className="px-3 py-2">Store</th>
                  <th className="px-3 py-2">Assigned Shift</th>
                  <th className="px-3 py-2">Attendance</th>
                  <th className="px-3 py-2">Overtime (MTD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {scopedStaff.map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2.5 font-semibold text-zinc-950">
                      {s.name} <span className="font-mono-num font-normal text-zinc-500">({s.empCode})</span>
                    </td>
                    <td className="px-3 py-2.5 text-zinc-700">{s.store}</td>
                    <td className="px-3 py-2.5">
                      <select
                        aria-label={`Shift for ${s.name}`}
                        value={s.shift}
                        onChange={(e) =>
                          onUpdateStaff(s.id, { shift: e.target.value as StaffMember['shift'] }, `${s.empCode} shift updated`)
                        }
                        className="h-9 rounded border border-zinc-300 bg-white px-2 text-xs"
                      >
                        <option value="Morning (09:30–18:30)">Morning (09:30–18:30)</option>
                        <option value="Evening (13:00–22:00)">Evening (13:00–22:00)</option>
                        <option value="Week Off">Week Off</option>
                      </select>
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onUpdateStaff(s.id, { checkedIn: !s.checkedIn })}
                        className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-mono-num text-[11px] font-semibold ${
                          s.checkedIn ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {s.checkedIn ? 'Checked In' : 'Check In'}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 font-mono-num">
                      <span>{s.overtimeHours}h</span>
                      <button
                        type="button"
                        onClick={() => onUpdateStaff(s.id, { overtimeHours: s.overtimeHours + 0.5 })}
                        className="ml-2 rounded border border-zinc-200 px-2 py-0.5 text-[11px] hover:bg-zinc-50"
                      >
                        +0.5h
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Leave & Holiday Calendar */}
      {tab === 'leave' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded border border-zinc-200 bg-white p-5 lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-950">Leave Approval Queue</h3>
            {scopedLeaves.length === 0 ? (
              <p className="text-xs text-zinc-500">No leave requests for {tenant.name}.</p>
            ) : (
              scopedLeaves.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded border border-zinc-200 p-4 text-xs">
                  <div>
                    <p className="font-semibold text-zinc-950">
                      {l.staffName} · {l.leaveType} Leave ({l.days}d)
                    </p>
                    <p className="mt-0.5 text-zinc-600">
                      {l.store} · <span className="font-mono-num">{l.dates}</span> · Reason: {l.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                        l.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : l.status === 'REJECTED'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {l.status}
                    </span>
                    {l.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onLeaveDecision(l.id, 'APPROVED')}
                          className="min-h-[36px] rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-800"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onLeaveDecision(l.id, 'REJECTED')}
                          className="min-h-[36px] rounded border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="rounded border border-zinc-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-zinc-900" />
              <h3 className="text-sm font-semibold text-zinc-950">Store Holiday Calendar</h3>
            </div>
            <div className="space-y-2.5 text-xs">
              {STORE_HOLIDAYS.map((h) => (
                <div key={h.date} className="rounded border border-zinc-200 p-3">
                  <p className="font-mono-num font-bold text-zinc-950">{h.date}</p>
                  <p className="font-medium text-zinc-800">{h.name}</p>
                  <p className="text-[11px] text-zinc-500">{h.scope}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Targets, Commissions & Training */}
      {tab === 'targets' && (
        <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-zinc-900" />
            <h3 className="text-sm font-semibold text-zinc-950">Sales Targets, Commissions &amp; Training Compliance</h3>
          </div>
          <StaffTargetBarChart
            data={scopedStaff.map((s) => ({
              name: s.name.split(' ')[0],
              targetK: Math.round(s.monthlyTargetInr / 1000),
              achievedK: Math.round(s.achievedSalesInr / 1000),
            }))}
          />
          <div className="space-y-3">
            {scopedStaff.map((s) => {
              const pct = Math.min(100, Math.round((s.achievedSalesInr / Math.max(1, s.monthlyTargetInr)) * 100));
              return (
                <div key={s.id} className="rounded border border-zinc-200 p-4 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-zinc-950">{s.name}</span>{' '}
                      <span className="text-zinc-500">({s.role} · {s.store})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-semibold text-emerald-700">
                        Commission: ₹{s.commissionInr.toLocaleString('en-IN')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                          s.trainingStatus === 'Certified'
                            ? 'bg-emerald-50 text-emerald-700'
                            : s.trainingStatus === 'In Progress'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {s.trainingStatus === 'Certified' ? <CheckCircle2 className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                        Training: {s.trainingStatus}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between font-mono-num text-[11px] text-zinc-600">
                    <span>Achieved: ₹{s.achievedSalesInr.toLocaleString('en-IN')}</span>
                    <span>Target: ₹{s.monthlyTargetInr.toLocaleString('en-IN')} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-zinc-100">
                    <div className="h-full bg-zinc-900 transition-all duration-150" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
