import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileSpreadsheet,
  Headphones,
  Lock,
  Mail,
  MessageSquare,
  Plus,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { FinanceCashFlowChart } from './AnalyticsCharts';
import type {
  CashierShift,
  HitlStatus,
  NotificationItem,
  SalesOrderItem,
  SopChecklist,
  SupportTicket,
  Tenant,
  VerticalBatchItem,
  VerticalMode,
} from '../types/rms';

/* ---------- 1. SOP & Store Compliance View (FEAT-018) ---------- */
export function SopComplianceView({
  tenant,
  checklists,
  onToggleItem,
  onTogglePhoto,
  onUpdateStatus,
  onNotify,
}: {
  tenant: Tenant;
  checklists: SopChecklist[];
  onToggleItem: (sopId: string, itemId: string) => void;
  onTogglePhoto: (sopId: string, itemId: string) => void;
  onUpdateStatus: (sopId: string, status: SopChecklist['status']) => void;
  onNotify: (title: string, message: string, channel: NotificationItem['channel'], severity: NotificationItem['severity']) => void;
}) {
  const scoped = checklists.filter((c) => c.tenantId === tenant.id);
  const totalItems = scoped.reduce((acc, c) => acc + c.items.length, 0);
  const doneItems = scoped.reduce((acc, c) => acc + c.items.filter((i) => i.done).length, 0);
  const compliancePct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Store Compliance Score</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-700">{compliancePct}%</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">{doneItems}/{totalItems} checklist steps done</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Active SOPs ({tenant.name})</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-zinc-950">{scoped.length}</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Opening, Expiry, Cash</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Awaiting Verification</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-amber-700">
            {scoped.filter((c) => c.status === 'SUBMITTED').length}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Supervisor sign-off</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Escalated / Overdue</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-red-700">
            {scoped.filter((c) => c.status === 'ESCALATED').length}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Auto-routed to Regional Mgr</p>
        </div>
      </div>

      <div className="space-y-4">
        {scoped.length === 0 ? (
          <div className="rounded border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
            No active SOP checklists for {tenant.name}.
          </div>
        ) : (
          scoped.map((sop) => {
            const allDone = sop.items.every((i) => i.done && (!i.requiresPhoto || i.photoAttached));
            return (
              <div key={sop.id} className="rounded border border-zinc-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <ClipboardCheck className="h-4 w-4 text-zinc-900" />
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-950">
                        {sop.category} — {sop.store}
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Assignee: {sop.assignee} · Due: <span className="font-mono-num">{sop.dueTime}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 font-mono-num text-[11px] font-semibold ${
                        sop.status === 'VERIFIED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : sop.status === 'ESCALATED'
                            ? 'bg-red-50 text-red-700'
                            : sop.status === 'SUBMITTED'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {sop.status}
                    </span>
                    {sop.status === 'PENDING' && (
                      <button
                        type="button"
                        disabled={!allDone}
                        onClick={() => {
                          onUpdateStatus(sop.id, 'SUBMITTED');
                          onNotify('SOP Submitted', `${sop.category} at ${sop.store} submitted for verification.`, 'In-App', 'info');
                        }}
                        className="min-h-[36px] rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Submit Evidence
                      </button>
                    )}
                    {(sop.status === 'SUBMITTED' || sop.status === 'ESCALATED') && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateStatus(sop.id, 'VERIFIED');
                          onNotify('SOP Verified', `${sop.category} at ${sop.store} verified by supervisor.`, 'In-App', 'info');
                        }}
                        className="min-h-[36px] rounded bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                      >
                        Verify &amp; Close
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {sop.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-zinc-200 px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleItem(sop.id, item.id)}
                        className="flex min-h-[36px] flex-1 items-center gap-2 text-left"
                      >
                        <CheckCircle2 className={`h-4 w-4 shrink-0 ${item.done ? 'text-emerald-600' : 'text-zinc-300'}`} />
                        <span className={item.done ? 'text-zinc-500 line-through' : 'font-medium text-zinc-900'}>
                          {item.label}
                        </span>
                      </button>
                      {item.requiresPhoto && (
                        <button
                          type="button"
                          onClick={() => onTogglePhoto(sop.id, item.id)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium ${
                            item.photoAttached
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          <Camera className="h-3.5 w-3.5" />
                          <span>{item.photoAttached ? 'Photo Attached' : 'Attach Photo'}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ---------- 2. Customer Support, Ticketing & SLA View (FEAT-020) ---------- */
export function SupportTicketingView({
  tenant,
  tickets,
  onCreateTicket,
  onResolveTicket,
  onEscalateTicket,
  onNotify,
}: {
  tenant: Tenant;
  tickets: SupportTicket[];
  onCreateTicket: (t: Omit<SupportTicket, 'id' | 'tenantId' | 'status' | 'slaMinutesLeft'>) => void;
  onResolveTicket: (id: string) => void;
  onEscalateTicket: (id: string) => void;
  onNotify: (title: string, message: string, channel: NotificationItem['channel'], severity: NotificationItem['severity']) => void;
}) {
  const [customerName, setCustomerName] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<SupportTicket['priority']>('P2');
  const [category, setCategory] = useState<SupportTicket['category']>('Return / Refund');

  const scoped = tickets.filter((t) => t.tenantId === tenant.id);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Open Tickets</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-zinc-950">
            {scoped.filter((t) => t.status !== 'RESOLVED').length}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">{tenant.name}</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">SLA At Risk (&lt;30m)</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-red-700">
            {scoped.filter((t) => t.status === 'OPEN' && t.slaMinutesLeft > 0 && t.slaMinutesLeft <= 30).length}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Auto-escalation armed</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Resolved Today</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-700">
            {scoped.filter((t) => t.status === 'RESOLVED').length}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Linked to POS/OMS</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Avg CSAT</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-zinc-950">4.8 / 5</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Post-resolution WhatsApp</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customerName.trim() || !subject.trim()) return;
            onCreateTicket({
              customerName: customerName.trim(),
              invoiceNo: invoiceNo.trim() || 'INV-POS-NEW',
              category,
              priority,
              assignee: 'Support Queue',
              subject: subject.trim(),
            });
            onNotify('New Support Ticket', `${priority} ${category} ticket created for ${customerName.trim()}.`, 'In-App', priority === 'P1' ? 'critical' : 'info');
            setCustomerName('');
            setInvoiceNo('');
            setSubject('');
          }}
          className="rounded border border-zinc-200 bg-white p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Headphones className="h-4 w-4 text-zinc-900" />
            <h3 className="text-sm font-semibold text-zinc-950">Log Customer Ticket</h3>
          </div>
          <input
            type="text"
            placeholder="Customer Name *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-11 w-full rounded border border-zinc-300 px-3 text-xs"
          />
          <input
            type="text"
            placeholder="Invoice / OMS Order # (e.g. INV-POS-9921)"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
            className="h-11 w-full rounded border border-zinc-300 px-3 font-mono-num text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
              className="h-11 rounded border border-zinc-300 bg-white px-2 text-xs"
            >
              <option value="Return / Refund">Return / Refund</option>
              <option value="Billing">Billing</option>
              <option value="Product Defect">Product Defect</option>
              <option value="Delivery">Delivery</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as SupportTicket['priority'])}
              className="h-11 rounded border border-zinc-300 bg-white px-2 text-xs"
            >
              <option value="P1">P1 (30m SLA)</option>
              <option value="P2">P2 (2h SLA)</option>
              <option value="P3">P3 (24h SLA)</option>
              <option value="P4">P4 (48h SLA)</option>
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Issue summary *"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded border border-zinc-300 p-2.5 text-xs"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            <span>Create Ticket</span>
          </button>
        </form>

        <div className="rounded border border-zinc-200 bg-white p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-zinc-950">Active Service Queue &amp; SLA Tracker</h3>
          <div className="mt-3 space-y-3">
            {scoped.map((t) => (
              <div key={t.id} className="rounded border border-zinc-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs font-bold text-zinc-950">{t.id}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono-num text-[10px] font-semibold ${
                        t.priority === 'P1'
                          ? 'bg-red-50 text-red-700'
                          : t.priority === 'P2'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {t.priority}
                    </span>
                    <span className="text-xs font-medium text-zinc-800">{t.customerName}</span>
                    <span className="font-mono-num text-[11px] text-zinc-500">({t.invoiceNo})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {t.status !== 'RESOLVED' && (
                      <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-amber-700">
                        <Clock className="h-3.5 w-3.5" />
                        {t.slaMinutesLeft}m left
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                        t.status === 'RESOLVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : t.status === 'ESCALATED'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-zinc-700">{t.subject}</p>
                {t.status !== 'RESOLVED' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResolveTicket(t.id);
                        onNotify('Ticket Resolved', `${t.id} closed & CSAT link queued via WhatsApp.`, 'WhatsApp', 'info');
                      }}
                      className="min-h-[36px] rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      Resolve &amp; Issue Credit Note
                    </button>
                    {t.status !== 'ESCALATED' && (
                      <button
                        type="button"
                        onClick={() => {
                          onEscalateTicket(t.id);
                          onNotify('Ticket Escalated', `${t.id} escalated to Store Manager.`, 'In-App', 'warning');
                        }}
                        className="min-h-[36px] rounded border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Escalate SLA
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Vertical Attribute & Policy Engine Panel (FEAT-019) ---------- */
export function VerticalPolicyPanel({
  tenant,
  batches,
  onQuarantineBatch,
}: {
  tenant: Tenant;
  batches: VerticalBatchItem[];
  onQuarantineBatch: (id: string) => void;
}) {
  const [selectedVertical, setSelectedVertical] = useState<'ALL' | VerticalMode>('ALL');
  const scoped = batches.filter(
    (b) => b.tenantId === tenant.id && (selectedVertical === 'ALL' || b.vertical === selectedVertical),
  );

  return (
    <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950">
            Vertical Attribute &amp; Inventory Policy Engine (FEAT-019)
          </h2>
          <p className="text-xs text-zinc-500">
            Unified FIFO / FEFO / Serial policies &amp; GS1 2D/GTIN batch recall across Garments, FMCG, Cosmetics &amp; Electronics.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'Garments', 'FMCG', 'Cosmetics', 'Electronics'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSelectedVertical(v)}
              className={`min-h-[36px] rounded px-3 py-1 text-xs font-medium ${
                selectedVertical === v ? 'bg-zinc-900 text-white' : 'border border-zinc-200 bg-zinc-50 text-zinc-700'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded border border-zinc-200">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
            <tr>
              <th className="px-3 py-2">SKU / Item</th>
              <th className="px-3 py-2">Vertical &amp; Policy</th>
              <th className="px-3 py-2">Batch / Serial</th>
              <th className="px-3 py-2">Expiry</th>
              <th className="px-3 py-2">GS1 2D String</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {scoped.map((b) => (
              <tr key={b.id}>
                <td className="px-3 py-2">
                  <div className="font-mono-num font-semibold text-zinc-950">{b.sku}</div>
                  <div className="text-zinc-600">{b.name}</div>
                </td>
                <td className="px-3 py-2">
                  <span className="font-medium text-zinc-900">{b.vertical}</span> ·{' '}
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold">{b.policy}</span>
                </td>
                <td className="px-3 py-2 font-mono-num">{b.batchOrSerial}</td>
                <td className="px-3 py-2 font-mono-num">{b.expiryDate ?? 'N/A'}</td>
                <td className="px-3 py-2 font-mono-num text-[11px] text-zinc-600">
                  <span className="inline-flex items-center gap-1">
                    <QrCode className="h-3.5 w-3.5 text-zinc-500" />
                    {b.gs1Code}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                      b.status === 'QUARANTINED'
                        ? 'bg-red-50 text-red-700'
                        : b.status === 'NEAR_EXPIRY'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </td>
                <td className="px-3 py-2">
                  {b.status !== 'QUARANTINED' ? (
                    <button
                      type="button"
                      onClick={() => onQuarantineBatch(b.id)}
                      className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100"
                    >
                      Recall / Quarantine
                    </button>
                  ) : (
                    <span className="text-[11px] text-red-700 font-medium">Blocked at POS</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- 4. Sales Orders & Cashier Shift Reconciliation (FEAT-022) ---------- */
export function SalesOrdersAndShiftPanel({
  tenant,
  salesOrders,
  shifts,
  onConvertQuote,
  onCloseShift,
}: {
  tenant: Tenant;
  salesOrders: SalesOrderItem[];
  shifts: CashierShift[];
  onConvertQuote: (id: string) => void;
  onCloseShift: (id: string, countedCash: number) => void;
}) {
  const [countedInput, setCountedInput] = useState('13150');
  const scopedOrders = salesOrders.filter((o) => o.tenantId === tenant.id);
  const scopedShifts = shifts.filter((s) => s.tenantId === tenant.id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded border border-zinc-200 bg-white p-5 space-y-3">
        <h3 className="text-sm font-semibold text-zinc-950">B2B/B2C Quotations &amp; Sales Orders (FEAT-022)</h3>
        <p className="text-xs text-zinc-500">Quote-to-order conversion, credit limit check, partial fulfillment &amp; salesperson commission.</p>
        <div className="space-y-2.5">
          {scopedOrders.map((o) => (
            <div key={o.id} className="rounded border border-zinc-200 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono-num font-bold text-zinc-950">
                  {o.orderNo ?? o.quoteNo} · {o.customer}
                </span>
                <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono-num text-[10px] font-semibold">
                  {o.status}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-zinc-600">
                <span>Salesperson: {o.salesperson} (Comm: ₹{o.commissionInr.toLocaleString('en-IN')})</span>
                <span className="font-mono-num font-semibold text-zinc-900">₹{o.amount.toLocaleString('en-IN')}</span>
              </div>
              {o.status === 'QUOTATION' && (
                <button
                  type="button"
                  onClick={() => onConvertQuote(o.id)}
                  className="mt-2.5 min-h-[36px] rounded bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Convert Quote → Sales Order
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded border border-zinc-200 bg-white p-5 space-y-3">
        <h3 className="text-sm font-semibold text-zinc-950">Cashier Shift &amp; Blind Cash Drawer Reconciliation</h3>
        {scopedShifts.map((sh) => {
          const variance = sh.countedCash !== null ? sh.countedCash - sh.expectedCash : null;
          return (
            <div key={sh.id} className="rounded border border-zinc-200 p-4 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono-num font-bold text-zinc-950">
                  {sh.registerId} · {sh.cashier}
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                    sh.status === 'OPEN' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {sh.status}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded bg-zinc-50 p-2.5 font-mono-num">
                <div>
                  <span className="block text-[10px] text-zinc-500">Opening Float</span>
                  <span className="font-semibold">₹{sh.openingFloat.toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-zinc-500">Cash Sales - Drops</span>
                  <span className="font-semibold">₹{(sh.cashSales - sh.cashDrops).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-zinc-500">Expected Cash</span>
                  <span className="font-semibold">₹{sh.expectedCash.toLocaleString('en-IN')}</span>
                </div>
              </div>
              {sh.status === 'OPEN' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    value={countedInput}
                    onChange={(e) => setCountedInput(e.target.value)}
                    aria-label="Counted cash amount"
                    className="h-10 w-36 rounded border border-zinc-300 px-3 font-mono-num text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onCloseShift(sh.id, Number(countedInput) || 0)}
                    className="min-h-[40px] rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                  >
                    Close Shift &amp; Reconcile
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded border border-amber-200 bg-amber-50 p-2.5">
                  <span>Counted: ₹{sh.countedCash?.toLocaleString('en-IN')}</span>
                  <span className="font-mono-num font-bold text-amber-800">
                    Variance: {variance !== null && variance >= 0 ? `+₹${variance}` : `-₹${Math.abs(variance ?? 0)}`}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 5. Unified Notification Drawer (FEAT-021) ---------- */
export function NotificationDrawer({
  open,
  onClose,
  notifications,
  onMarkAllRead,
}: {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}) {
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [dpdpFilter, setDpdpFilter] = useState(true);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-zinc-950/30" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-zinc-900" />
            <h2 className="text-sm font-semibold text-zinc-950">Unified Notification Engine (FEAT-021)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="flex h-10 w-10 items-center justify-center rounded border border-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-700">WhatsApp Business API Alerts</span>
            <button
              type="button"
              onClick={() => setWhatsappEnabled((v) => !v)}
              className={`rounded px-2.5 py-1 font-mono-num text-[11px] font-semibold ${
                whatsappEnabled ? 'bg-emerald-700 text-white' : 'bg-zinc-200 text-zinc-700'
              }`}
            >
              {whatsappEnabled ? 'ACTIVE' : 'PAUSED'}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-700">DPDP Consent Suppression</span>
            <button
              type="button"
              onClick={() => setDpdpFilter((v) => !v)}
              className={`rounded px-2.5 py-1 font-mono-num text-[11px] font-semibold ${
                dpdpFilter ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-700'
              }`}
            >
              {dpdpFilter ? 'ENFORCED' : 'OFF'}
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded border p-3.5 text-xs ${
                n.read ? 'border-zinc-200 bg-white' : 'border-zinc-900 bg-zinc-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-mono-num text-[10px] font-semibold uppercase text-zinc-600">
                  {n.channel === 'WhatsApp' ? <MessageSquare className="h-3 w-3 text-emerald-600" /> : <Mail className="h-3 w-3" />}
                  {n.channel}
                </span>
                <span className="font-mono-num text-[10px] text-zinc-500">{n.timestamp}</span>
              </div>
              <p className="mt-1 font-semibold text-zinc-950">{n.title}</p>
              <p className="mt-0.5 text-zinc-600">{n.message}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-200 p-4">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[44px] w-full rounded bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Mark All Notifications Read
          </button>
        </div>
      </aside>
    </div>
  );
}

/* ---------- 6. Finance Statements & Period Close Panel (FEAT-016 Ext) ---------- */
export function FinanceStatementsPanel() {
  const [periodClosed, setPeriodClosed] = useState(false);

  return (
    <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-zinc-900" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">Double-Entry GL Statements &amp; Period Close (FEAT-016)</h3>
            <p className="text-xs text-zinc-500">Balance Sheet, Cash Flow, Cost-Center P&amp;L &amp; Financial Period Locking.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPeriodClosed((v) => !v)}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium ${
            periodClosed ? 'bg-emerald-700 text-white' : 'bg-zinc-900 text-white hover:bg-zinc-800'
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          <span>{periodClosed ? 'FY26-Q3 Period Locked' : 'Close FY26-Q3 Period'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
        <div className="rounded border border-zinc-200 p-4">
          <p className="font-semibold text-zinc-950">Balance Sheet Snapshot</p>
          <p className="mt-2 flex justify-between"><span>Total Assets (Inventory + Cash)</span><span className="font-mono-num font-bold">₹64.2L</span></p>
          <p className="mt-1 flex justify-between"><span>Total Liabilities (AP + GST)</span><span className="font-mono-num font-bold">₹18.7L</span></p>
          <p className="mt-1 flex justify-between border-t border-zinc-100 pt-1"><span>Owner Equity</span><span className="font-mono-num font-bold text-emerald-700">₹45.5L</span></p>
        </div>
        <div className="rounded border border-zinc-200 p-4">
          <p className="font-semibold text-zinc-950">Cash Flow Statement (MTD)</p>
          <p className="mt-2 flex justify-between"><span>Operating Cash Inflow</span><span className="font-mono-num font-bold text-emerald-700">+₹19.4L</span></p>
          <p className="mt-1 flex justify-between"><span>Vendor Payouts</span><span className="font-mono-num font-bold text-red-700">-₹11.2L</span></p>
          <p className="mt-1 flex justify-between border-t border-zinc-100 pt-1"><span>Net Cash Flow</span><span className="font-mono-num font-bold">+₹8.2L</span></p>
        </div>
        <div className="rounded border border-zinc-200 p-4">
          <p className="font-semibold text-zinc-950">Cost-Center &amp; Tax KPIs</p>
          <p className="mt-2 flex justify-between"><span>Store A / Store B GM</span><span className="font-mono-num font-bold">34.2% / 29.8%</span></p>
          <p className="mt-1 flex justify-between"><span>GST ITC Match</span><span className="font-mono-num font-bold text-emerald-700">98.4%</span></p>
          <p className="mt-1 flex justify-between"><span>DPO / Shrinkage Prov.</span><span className="font-mono-num font-bold">24d / ₹0.42L</span></p>
        </div>
      </div>

      <div className="rounded border border-zinc-200 p-4">
        <p className="mb-2 text-xs font-semibold text-zinc-950">6-Month Operating Cash Inflow vs. Vendor Payouts (₹ Lakhs)</p>
        <FinanceCashFlowChart />
      </div>
    </div>
  );
}

/* ---------- 7. Super Admin Security & DPDP Panel (FEAT-001 Ext) ---------- */
export function SuperAdminSecurityPanel({ onNotify }: { onNotify: (title: string, message: string, channel: NotificationItem['channel'], severity: NotificationItem['severity']) => void }) {
  const [mfaRequired, setMfaRequired] = useState(true);

  return (
    <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">Security, MFA &amp; DPDP Compliance Controls (FEAT-001)</h3>
            <p className="text-xs text-zinc-500">Enforce MFA across HQ/Store Admins, inspect active device sessions &amp; export DPDP audit logs.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMfaRequired((v) => !v)}
            className={`min-h-[36px] rounded px-3 py-1 text-xs font-medium ${
              mfaRequired ? 'bg-emerald-700 text-white' : 'border border-zinc-300 bg-zinc-50 text-zinc-700'
            }`}
          >
            MFA Policy: {mfaRequired ? 'REQUIRED' : 'OPTIONAL'}
          </button>
          <button
            type="button"
            onClick={() => onNotify('DPDP Export Ready', 'Anonymized tenant consent & audit bundle generated.', 'In-App', 'info')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export DPDP Audit</span>
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded border border-zinc-200 p-3">
          <p className="font-semibold text-zinc-900">Active HQ Session</p>
          <p className="mt-1 font-mono-num text-zinc-600">Chrome / Windows · Mumbai IN</p>
        </div>
        <div className="rounded border border-zinc-200 p-3">
          <p className="font-semibold text-zinc-900">POS Terminal #01</p>
          <p className="mt-1 font-mono-num text-zinc-600">Electron / Offline-Ready · Store A</p>
        </div>
        <div className="rounded border border-zinc-200 p-3">
          <p className="font-semibold text-zinc-900">Suspicious Activity</p>
          <p className="mt-1 inline-flex items-center gap-1 font-mono-num text-emerald-700">
            <ShieldAlert className="h-3.5 w-3.5" /> 0 blocked logins (24h)
          </p>
        </div>
      </div>
    </div>
  );
}

export type { HitlStatus };
export { AlertTriangle };
