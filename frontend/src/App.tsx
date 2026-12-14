import { useEffect, useState } from 'react';
import { Badge } from '@astryxdesign/core';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { Bell, Bot, Building2, Globe, Menu, Search, ShieldCheck, X } from 'lucide-react';
import { NotificationDrawer } from './components/ExtendedPortals';
import { GenAiDrawer } from './components/GenAiDrawer';
import { PortalViews } from './components/PortalViews';
import { PublicLanding } from './components/PublicLanding';
import { ROLE_AVATAR_MAP, RoleAvatar } from './components/RoleAvatar';
import {
  persistLeaveDecision,
  persistNewStaff,
  persistNewTicket,
  persistPoDecision,
  persistSopPatch,
  persistStaffPatch,
  persistTicketPatch,
  seedAndBootstrapTenant,
} from './lib/apiClient';
import {
  INITIAL_ANOMALIES,
  INITIAL_CASHIER_SHIFTS,
  INITIAL_FABRIC_RECS,
  INITIAL_FORECASTS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PO_RECS,
  INITIAL_SALES_ORDERS,
  INITIAL_SOP_CHECKLISTS,
  INITIAL_STAFF_MEMBERS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_VERTICAL_BATCHES,
  PORTALS,
  TENANTS,
} from './data/mockRmsData';
import type {
  CashierShift,
  HitlAuditEntry,
  HitlStatus,
  LeaveRequest,
  NotificationItem,
  PortalId,
  SalesOrderItem,
  SopChecklist,
  StaffMember,
  SupportTicket,
  VerticalBatchItem,
} from './types/rms';

export function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'workspace'>('landing');
  const [selectedTenantId, setSelectedTenantId] = useState(TENANTS[0].id);
  const [activePortal, setActivePortal] = useState<PortalId>('super-admin');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [compactDensity, setCompactDensity] = useState(false);

  const [poRecs, setPoRecs] = useState(INITIAL_PO_RECS);
  const [fabricRecs, setFabricRecs] = useState(INITIAL_FABRIC_RECS);
  const [anomalies, setAnomalies] = useState(INITIAL_ANOMALIES);
  const [auditLog, setAuditLog] = useState<HitlAuditEntry[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [sopChecklists, setSopChecklists] = useState<SopChecklist[]>(INITIAL_SOP_CHECKLISTS);
  const [verticalBatches, setVerticalBatches] = useState<VerticalBatchItem[]>(INITIAL_VERTICAL_BATCHES);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);
  const [salesOrders, setSalesOrders] = useState<SalesOrderItem[]>(INITIAL_SALES_ORDERS);
  const [cashierShifts, setCashierShifts] = useState<CashierShift[]>(INITIAL_CASHIER_SHIFTS);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(INITIAL_STAFF_MEMBERS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [wsPalette, setWsPalette] = useState<'tangerine' | 'obsidian' | 'emerald' | 'cobalt'>('tangerine');
  const [dbMode, setDbMode] = useState<'checking' | 'mongodb' | 'mock'>('checking');

  // Hydrate tenant state from MongoDB Atlas API when backend/api is running
  useEffect(() => {
    let active = true;
    seedAndBootstrapTenant(selectedTenantId).then((payload) => {
      if (!active) return;
      if (!payload) {
        setDbMode('mock');
        return;
      }
      setDbMode('mongodb');
      if (payload.poRecs.length > 0) {
        setPoRecs((prev) => [...payload.poRecs, ...prev.filter((p) => p.tenantId !== selectedTenantId)]);
      }
      if (payload.staffMembers.length > 0) {
        setStaffMembers((prev) => [...payload.staffMembers, ...prev.filter((s) => s.tenantId !== selectedTenantId)]);
      }
      if (payload.leaveRequests.length > 0) {
        setLeaveRequests((prev) => [...payload.leaveRequests, ...prev.filter((l) => l.tenantId !== selectedTenantId)]);
      }
      if (payload.supportTickets.length > 0) {
        setSupportTickets((prev) => [...payload.supportTickets, ...prev.filter((t) => t.tenantId !== selectedTenantId)]);
      }
      if (payload.sopChecklists.length > 0) {
        setSopChecklists((prev) => [...payload.sopChecklists, ...prev.filter((c) => c.tenantId !== selectedTenantId)]);
      }
      if (payload.auditLog.length > 0) {
        setAuditLog(payload.auditLog);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedTenantId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const unreadCount = notifications.filter((n) => n.tenantId === selectedTenantId && !n.read).length;

  const pushNotification = (
    title: string,
    message: string,
    channel: NotificationItem['channel'],
    severity: NotificationItem['severity'],
  ) => {
    const item: NotificationItem = {
      id: `ntf-${Date.now()}`,
      tenantId: selectedTenantId,
      channel,
      severity,
      title,
      message,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const tenant = TENANTS.find((t) => t.id === selectedTenantId) ?? TENANTS[0];
  const portalMeta = PORTALS.find((p) => p.id === activePortal) ?? PORTALS[0];

  const appendAudit = (portal: string, action: string, decision: HitlStatus) => {
    const entry: HitlAuditEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      tenantId: tenant.id,
      portal,
      action,
      decision,
      actor: 'Developer (HITL)',
    };
    setAuditLog((prev) => [entry, ...prev]);
  };

  const handlePoDecision = (id: string, status: HitlStatus) => {
    const target = poRecs.find((p) => p.id === id);
    setPoRecs((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    if (target) appendAudit('M-Buyer', `PO ${target.sku} (${target.moqRoundedQty} pcs)`, status);
    if (dbMode === 'mongodb') void persistPoDecision(selectedTenantId, id, status);
  };

  const handleFabricDecision = (id: string, status: HitlStatus) => {
    const target = fabricRecs.find((f) => f.id === id);
    setFabricRecs((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
    if (target) appendAudit('M-Buyer', `Fabric ${target.style} (${target.orderQtyM}m)`, status);
  };

  const handleAnomalyDecision = (id: string, status: HitlStatus) => {
    const target = anomalies.find((a) => a.id === id);
    setAnomalies((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (target) appendAudit('Finance', `3-Way Match ${target.invoiceNo}`, status);
  };

  const handleGenAiDraft = (assistantName: string, actionLabel: string) => {
    appendAudit(assistantName, actionLabel, 'PENDING_HITL');
  };

  if (viewMode === 'landing') {
    return (
      <PublicLanding
        onEnterWorkspace={(portal) => {
          if (portal) setActivePortal(portal);
          setViewMode('workspace');
        }}
      />
    );
  }

  return (
    <Theme theme={neutralTheme}>
    <div
      data-role-group={portalMeta.group}
      data-ws-palette={wsPalette}
      style={{ backgroundColor: 'var(--ws-bg)' }}
      className="min-h-screen text-zinc-950 transition-colors duration-150"
    >
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-white lg:flex">
          <div className="border-b border-zinc-200 px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold tracking-tight text-zinc-950">eRetailMS</span>
              <span className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-700">
                SaaS v1
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500">AI/ML + GenAI Retail OS</p>
          </div>

          <nav aria-label="RMS Portals" className="flex-1 space-y-1 overflow-y-auto p-3">
            {PORTALS.map((p) => {
              const isActive = p.id === activePortal;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePortal(p.id)}
                  style={isActive ? { backgroundColor: 'var(--ws-accent)' } : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left text-sm transition-colors duration-150 ${
                    isActive
                      ? 'font-medium text-white'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <RoleAvatar portalId={p.id} size="sm" showOnline={false} />
                    <span className="truncate">{p.label}</span>
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono-num text-[10px] ${
                      isActive ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-600'
                    }`}
                  >
                    {p.badge}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-zinc-200 p-4 text-xs text-zinc-500">
            <div className="flex items-center gap-1.5 font-medium text-zinc-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>WRITE_WITH_HITL</span>
            </div>
            <p className="mt-1 text-[11px]">Stage A Demo · 17 Portals · 11 ML · 6 RAG</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-700">
              <span className={`h-2 w-2 rounded-full ${dbMode === 'mongodb' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span>{dbMode === 'mongodb' ? 'DB: MongoDB Atlas' : dbMode === 'checking' ? 'DB: Connecting…' : 'Mode: Local Mock'}</span>
            </div>
          </div>
        </aside>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="fixed inset-0 bg-zinc-950/30" onClick={() => setMobileNavOpen(false)} />
            <aside className="relative z-50 flex w-72 flex-col border-r border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
                <span className="font-bold text-zinc-950">eRetailMS Portals</span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-3">
                {PORTALS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActivePortal(p.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded px-3 py-2 text-sm ${
                      p.id === activePortal ? 'bg-zinc-900 font-medium text-white' : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span>{p.label}</span>
                    <span className="font-mono-num text-[10px]">{p.badge}</span>
                  </button>
                ))}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-base font-semibold text-zinc-950 sm:text-lg">{portalMeta.label}</h1>
                  <Badge variant="neutral" label={portalMeta.badge} />
                </div>
                <p className="text-xs text-zinc-500">{portalMeta.group} · Astryx Cascade Theme</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCmdQuery('');
                  setCmdOpen(true);
                }}
                aria-label="Open Command Palette (Ctrl+K)"
                className="hidden min-h-[44px] items-center gap-2 rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 md:inline-flex"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Quick jump…</span>
                <kbd className="rounded border border-zinc-300 bg-white px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-700">
                  ⌘K
                </kbd>
              </button>
              <div className="flex items-center gap-2 rounded border border-zinc-200 bg-zinc-50 px-2.5">
                <Building2 className="h-4 w-4 text-zinc-500" />
                <label htmlFor="tenant-switcher" className="sr-only">
                  Select Tenant
                </label>
                <select
                  id="tenant-switcher"
                  value={selectedTenantId}
                  onChange={(e) => setSelectedTenantId(e.target.value)}
                  className="h-11 bg-transparent text-xs font-medium text-zinc-900 focus:outline-none sm:text-sm"
                >
                  {TENANTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.tier})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setCompactDensity((v) => !v)}
                className="hidden min-h-[44px] items-center rounded border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono-num text-xs font-medium text-zinc-700 hover:bg-zinc-100 sm:inline-flex"
              >
                {compactDensity ? 'Compact' : 'Comfort'}
              </button>

              <button
                type="button"
                onClick={() => setViewMode('landing')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 sm:text-sm"
              >
                <Globe className="h-4 w-4" />
                <span>Public Site</span>
              </button>

              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                aria-label="Open notifications"
                className="relative inline-flex min-h-[44px] items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 sm:text-sm"
              >
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Alerts</span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-red-600 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <div className="hidden items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2 py-1.5 sm:flex" role="group" aria-label="Workspace color palette">
                {(
                  [
                    { id: 'tangerine', label: 'Warm Tangerine', dot: '#EA5F20' },
                    { id: 'obsidian', label: 'Swiss Obsidian', dot: '#18181B' },
                    { id: 'emerald', label: 'Emerald Matcha', dot: '#047857' },
                    { id: 'cobalt', label: 'Cobalt SaaS', dot: '#1D4ED8' },
                  ] as const
                ).map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setWsPalette(pal.id)}
                    aria-label={`Switch palette to ${pal.label}`}
                    title={pal.label}
                    aria-pressed={wsPalette === pal.id}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      wsPalette === pal.id ? 'scale-110 border-zinc-950' : 'border-white opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: pal.dot }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                style={{ backgroundColor: 'var(--ws-accent)' }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2 text-xs font-medium text-white transition-opacity duration-150 hover:opacity-90 sm:text-sm"
              >
                <Bot className="h-4 w-4" />
                <span>Ask GenAI</span>
              </button>

              <div className="hidden items-center gap-2.5 rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 md:flex">
                <RoleAvatar portalId={activePortal} size="md" />
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-zinc-950">{ROLE_AVATAR_MAP[activePortal].personaName}</p>
                  <p className="font-mono-num text-[10px] text-zinc-500">{ROLE_AVATAR_MAP[activePortal].roleTitle}</p>
                </div>
              </div>
            </div>
          </header>

          <main className={compactDensity ? 'flex-1 p-3 sm:p-4' : 'flex-1 p-4 sm:p-6'}>
            <div key={activePortal} className="animate-panel">
              <PortalViews
                portal={activePortal}
                tenant={tenant}
                forecasts={INITIAL_FORECASTS}
                poRecs={poRecs}
                fabricRecs={fabricRecs}
                anomalies={anomalies}
                auditLog={auditLog}
                onPoDecision={handlePoDecision}
                onFabricDecision={handleFabricDecision}
                onAnomalyDecision={handleAnomalyDecision}
                sopChecklists={sopChecklists}
                onToggleSopItem={(sopId, itemId) =>
                  setSopChecklists((prev) =>
                    prev.map((s) =>
                      s.id === sopId
                        ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) }
                        : s,
                    ),
                  )
                }
                onToggleSopPhoto={(sopId, itemId) =>
                  setSopChecklists((prev) =>
                    prev.map((s) =>
                      s.id === sopId
                        ? {
                            ...s,
                            items: s.items.map((i) =>
                              i.id === itemId ? { ...i, photoAttached: !i.photoAttached } : i,
                            ),
                          }
                        : s,
                    ),
                  )
                }
                onUpdateSopStatus={(sopId, status) => {
                  setSopChecklists((prev) => prev.map((s) => (s.id === sopId ? { ...s, status } : s)));
                  appendAudit('SOP Compliance', `SOP ${sopId} -> ${status}`, 'APPROVED');
                  if (dbMode === 'mongodb') void persistSopPatch(selectedTenantId, sopId, { status });
                }}
                verticalBatches={verticalBatches}
                onQuarantineBatch={(id) => {
                  const target = verticalBatches.find((b) => b.id === id);
                  setVerticalBatches((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'QUARANTINED' } : b)));
                  if (target) {
                    appendAudit('Inventory Policy', `Quarantined ${target.batchOrSerial}`, 'HELD');
                    pushNotification('Batch Recall Triggered', `${target.sku} (${target.batchOrSerial}) quarantined across all stores.`, 'WhatsApp', 'critical');
                  }
                }}
                supportTickets={supportTickets}
                onCreateTicket={(t) => {
                  const id = `TKT-${Math.floor(4100 + Math.random() * 800)}`;
                  const newTicket = { ...t, id, tenantId: selectedTenantId, status: 'OPEN' as const, slaMinutesLeft: t.priority === 'P1' ? 30 : 120 };
                  setSupportTickets((prev) => [newTicket, ...prev]);
                  if (dbMode === 'mongodb') void persistNewTicket(selectedTenantId, newTicket);
                }}
                onResolveTicket={(id) => {
                  setSupportTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'RESOLVED', csat: 5 } : t)));
                  appendAudit('Support SLA', `Resolved ${id}`, 'APPROVED');
                  if (dbMode === 'mongodb') void persistTicketPatch(selectedTenantId, id, { status: 'RESOLVED', csat: 5 });
                }}
                onEscalateTicket={(id) => {
                  setSupportTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'ESCALATED' } : t)));
                  appendAudit('Support SLA', `Escalated ${id}`, 'HELD');
                  if (dbMode === 'mongodb') void persistTicketPatch(selectedTenantId, id, { status: 'ESCALATED' });
                }}
                salesOrders={salesOrders}
                onConvertQuote={(id) => {
                  setSalesOrders((prev) =>
                    prev.map((o) =>
                      o.id === id ? { ...o, orderNo: `SO-2026-${Math.floor(400 + Math.random() * 99)}`, status: 'CONFIRMED' } : o,
                    ),
                  );
                  pushNotification('Quote Converted', 'Sales Order confirmed & ATP stock reserved.', 'In-App', 'info');
                }}
                cashierShifts={cashierShifts}
                onCloseShift={(id, countedCash) => {
                  setCashierShifts((prev) =>
                    prev.map((s) => (s.id === id ? { ...s, countedCash, status: 'CLOSED_PENDING_SIGN' } : s)),
                  );
                  appendAudit('Cashier Shift', `Shift ${id} closed (₹${countedCash})`, 'PENDING_HITL');
                  pushNotification('Shift Reconciliation Submitted', `Register shift ${id} closed with ₹${countedCash} counted.`, 'In-App', 'warning');
                }}
                staffMembers={staffMembers}
                leaveRequests={leaveRequests}
                onAddStaff={(member) => {
                  const id = `emp-${Date.now()}`;
                  const empCode = `EMP-${Math.floor(400 + Math.random() * 500)}`;
                  const created = { ...member, id, tenantId: selectedTenantId, empCode };
                  setStaffMembers((prev) => [created, ...prev]);
                  appendAudit('Staff & HRMS', `Onboarded ${member.name} (${empCode})`, 'APPROVED');
                  if (dbMode === 'mongodb') void persistNewStaff(selectedTenantId, created);
                }}
                onUpdateStaff={(id, patch, auditMsg) => {
                  setStaffMembers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
                  if (auditMsg) appendAudit('Staff & HRMS', auditMsg, 'APPROVED');
                  if (dbMode === 'mongodb') void persistStaffPatch(selectedTenantId, id, patch);
                }}
                onLeaveDecision={(id, status) => {
                  const target = leaveRequests.find((l) => l.id === id);
                  setLeaveRequests((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
                  if (target) {
                    appendAudit('Staff & HRMS', `Leave ${target.staffName} (${target.dates}) -> ${status}`, status === 'APPROVED' ? 'APPROVED' : 'HELD');
                    pushNotification(`Leave ${status}`, `${target.staffName}'s ${target.leaveType} leave (${target.dates}) was ${status.toLowerCase()}.`, 'In-App', 'info');
                  }
                  if (dbMode === 'mongodb') void persistLeaveDecision(selectedTenantId, id, status);
                }}
                onNotify={pushNotification}
              />
            </div>
          </main>
        </div>
      </div>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications.filter((n) => n.tenantId === selectedTenantId)}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => (n.tenantId === selectedTenantId ? { ...n, read: true } : n)))
        }
      />

      <GenAiDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activePortal={activePortal}
        tenantName={tenant.name}
        tenantId={tenant.id}
        onHitlDraftTrigger={handleGenAiDraft}
      />

      {/* Linear/Stripe-Hallmark Cmd+K Command Palette */}
      {cmdOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Workspace Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/40 p-4 pt-20 backdrop-blur-xs"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="animate-panel w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to any of 17 portals or actions..."
                className="w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none"
              />
              <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono-num text-[10px] text-zinc-500">
                ESC
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 text-xs">
              <p className="px-2 py-1 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Portals
              </p>
              {PORTALS.filter(
                (p) =>
                  p.label.toLowerCase().includes(cmdQuery.toLowerCase()) ||
                  p.group.toLowerCase().includes(cmdQuery.toLowerCase()),
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePortal(p.id);
                    setCmdOpen(false);
                  }}
                  className="flex min-h-[40px] w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-zinc-100"
                >
                  <span className="flex items-center gap-2.5 font-medium text-zinc-900">
                    <RoleAvatar portalId={p.id} size="sm" showOnline={false} />
                    <span>{p.label}</span>
                  </span>
                  <span className="font-mono-num text-[10px] text-zinc-500">
                    {p.group} · {p.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
    </Theme>
  );
}

export default App;
