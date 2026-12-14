import React, { useState } from 'react';
import { Card } from '@astryxdesign/core';
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  ShieldAlert,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import {
  BASKET_RULES,
  POS_RECOMMENDATIONS,
  VENDOR_SCORES,
} from '../data/mockRmsData';
import {
  FinanceStatementsPanel,
  SalesOrdersAndShiftPanel,
  SopComplianceView,
  SuperAdminSecurityPanel,
  SupportTicketingView,
  VerticalPolicyPanel,
} from './ExtendedPortals';
import {
  DemandForecastAnalysisPanel,
  SalesAnalyticsDashboard,
} from './SalesAndDemandAnalytics';
import { CrmRfmChart, HourlyPosChart } from './AnalyticsCharts';
import { RoleAvatar, inferRolePortalFromTitle } from './RoleAvatar';
import { StaffManagementView } from './StaffManagementView';
import type {
  CashierShift,
  FabricOrderRec,
  ForecastItem,
  HitlAuditEntry,
  HitlStatus,
  LeaveRequest,
  NotificationItem,
  PoRecommendation,
  PortalId,
  SalesOrderItem,
  SopChecklist,
  StaffMember,
  SupportTicket,
  Tenant,
  ThreeWayMatchAnomaly,
  VerticalBatchItem,
} from '../types/rms';

interface PortalViewsProps {
  portal: PortalId;
  tenant: Tenant;
  forecasts: ForecastItem[];
  poRecs: PoRecommendation[];
  fabricRecs: FabricOrderRec[];
  anomalies: ThreeWayMatchAnomaly[];
  auditLog: HitlAuditEntry[];
  onPoDecision: (id: string, status: HitlStatus) => void;
  onFabricDecision: (id: string, status: HitlStatus) => void;
  onAnomalyDecision: (id: string, status: HitlStatus) => void;
  sopChecklists: SopChecklist[];
  onToggleSopItem: (sopId: string, itemId: string) => void;
  onToggleSopPhoto: (sopId: string, itemId: string) => void;
  onUpdateSopStatus: (sopId: string, status: SopChecklist['status']) => void;
  verticalBatches: VerticalBatchItem[];
  onQuarantineBatch: (id: string) => void;
  supportTickets: SupportTicket[];
  onCreateTicket: (t: Omit<SupportTicket, 'id' | 'tenantId' | 'status' | 'slaMinutesLeft'>) => void;
  onResolveTicket: (id: string) => void;
  onEscalateTicket: (id: string) => void;
  salesOrders: SalesOrderItem[];
  onConvertQuote: (id: string) => void;
  cashierShifts: CashierShift[];
  onCloseShift: (id: string, countedCash: number) => void;
  staffMembers: StaffMember[];
  leaveRequests: LeaveRequest[];
  onAddStaff: (member: Omit<StaffMember, 'id' | 'tenantId' | 'empCode'>) => void;
  onUpdateStaff: (id: string, patch: Partial<StaffMember>, auditMsg?: string) => void;
  onLeaveDecision: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  onNotify: (title: string, message: string, channel: NotificationItem['channel'], severity: NotificationItem['severity']) => void;
}

interface KpiCardItem {
  label: string;
  value: string | number;
  sub: string;
  tone?: 'neutral' | 'emerald' | 'amber' | 'rose';
}

const KpiStrip: React.FC<{ items: KpiCardItem[] }> = ({ items }) => {
  const toneClass: Record<NonNullable<KpiCardItem['tone']>, string> = {
    neutral: 'text-zinc-500',
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    rose: 'text-rose-700',
  };
  const topBorderClass: Record<NonNullable<KpiCardItem['tone']>, string> = {
    neutral: 'border-t-zinc-900',
    emerald: 'border-t-emerald-600',
    amber: 'border-t-amber-500',
    rose: 'border-t-rose-600',
  };
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((k) => (
        <Card key={k.label} className={`card-lift border-t-2 ${topBorderClass[k.tone ?? 'neutral']}`}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{k.label}</p>
          <p className="font-display mt-1 font-mono-num text-2xl font-bold text-zinc-950">{k.value}</p>
          <p className={`mt-1 text-xs font-medium ${toneClass[k.tone ?? 'neutral']}`}>{k.sub}</p>
        </Card>
      ))}
    </div>
  );
};

const SubTabBar: React.FC<{
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}> = ({ tabs, active, onChange }) => (
  <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3" role="tablist">
    {tabs.map((t) => {
      const isActive = t.id === active;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(t.id)}
          className={`min-h-[44px] rounded border px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
            isActive
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          {t.label}
        </button>
      );
    })}
  </div>
);

const StatusPill: React.FC<{ status: HitlStatus }> = ({ status }) => {
  const styles: Record<HitlStatus, string> = {
    PENDING_HITL: 'border-amber-300 bg-amber-50 text-amber-800',
    APPROVED: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    OVERRIDDEN: 'border-zinc-300 bg-zinc-100 text-zinc-800',
    HELD: 'border-rose-300 bg-rose-50 text-rose-800',
  };
  return (
    <span className={`inline-flex rounded border px-2 py-0.5 font-mono-num text-[11px] font-medium ${styles[status]}`}>
      {status}
    </span>
  );
};

export const PortalViews: React.FC<PortalViewsProps> = ({
  portal,
  tenant,
  forecasts,
  poRecs,
  fabricRecs,
  anomalies,
  auditLog,
  onPoDecision,
  onFabricDecision,
  onAnomalyDecision,
  sopChecklists,
  onToggleSopItem,
  onToggleSopPhoto,
  onUpdateSopStatus,
  verticalBatches,
  onQuarantineBatch,
  supportTickets,
  onCreateTicket,
  onResolveTicket,
  onEscalateTicket,
  salesOrders,
  onConvertQuote,
  cashierShifts,
  onCloseShift,
  staffMembers,
  leaveRequests,
  onAddStaff,
  onUpdateStaff,
  onLeaveDecision,
  onNotify,
}) => {
  const [subTabs, setSubTabs] = useState<Record<string, string>>({});
  const [posCart, setPosCart] = useState<{ sku: string; name: string; price: number; qty: number }[]>([
    { sku: 'SKU-101', name: 'Cotton Shirt', price: 899, qty: 1 },
    { sku: 'SKU-205', name: 'Denim Jeans', price: 1499, qty: 1 },
    { sku: 'SKU-402', name: 'Socks (Pack of 2)', price: 198, qty: 1 },
  ]);
  const [jobWorkOptIn, setJobWorkOptIn] = useState(true);
  const [staffTasks, setStaffTasks] = useState([
    { id: 'st-1', title: 'Weekly stock count (Store A)', done: true },
    { id: 'st-2', title: 'Vendor follow-up call (Apex Textiles)', done: false },
    { id: 'st-3', title: 'Shift roster — next week', done: false },
  ]);
  // Tier 1 Ginesys-Parity Interactive State (FEAT-011, FEAT-012, FEAT-013)
  const [matrixStyle, setMatrixStyle] = useState('STY-OXF-2026');
  const [matrixMrp, setMatrixMrp] = useState(1499);
  const [matrixColors, setMatrixColors] = useState<string[]>(['Navy', 'White']);
  const [matrixSizes, setMatrixSizes] = useState<string[]>(['M', 'L', 'XL']);
  const [gstOrigin, setGstOrigin] = useState('MH (27)');
  const [gstDest, setGstDest] = useState('KA (29)');
  const [gstAmount, setGstAmount] = useState(65000);
  const [posOffline, setPosOffline] = useState(false);
  const [offlineBills, setOfflineBills] = useState<{ id: string; total: number; tenders: string }[]>([
    { id: 'OFF-1001', total: 2398, tenders: 'UPI ₹1,500 + Cash ₹898' },
  ]);
  const [tenderCash, setTenderCash] = useState(500);
  const [tenderUpi, setTenderUpi] = useState(1500);
  const [tenderCreditNote, setTenderCreditNote] = useState(596);

  const getTab = (key: string, fallback: string) => subTabs[key] ?? fallback;
  const setTab = (key: string, val: string) => setSubTabs((prev) => ({ ...prev, [key]: val }));

  const tenantForecasts = forecasts.filter((f) => f.tenantId === tenant.id);
  const tenantPos = poRecs.filter((p) => p.tenantId === tenant.id);
  const tenantFabric = fabricRecs.filter((f) => f.tenantId === tenant.id);
  const tenantVendors = VENDOR_SCORES.filter((v) => v.tenantId === tenant.id);
  const tenantAnomalies = anomalies.filter((a) => a.tenantId === tenant.id);

  // 01 & 12: Super Admin / Head Office
  if (portal === 'super-admin' || portal === 'head-office') {
    const activeTab = getTab(portal, portal === 'head-office' ? 'sales-bi' : 'audit');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Active Stores', value: tenant.storesCount, sub: '↑ 94.3% Forecast Accuracy', tone: 'emerald' },
            { label: "Today's Sales (Mod 12)", value: '₹48.2K', sub: '162 Footfall · 3 Returns', tone: 'neutral' },
            { label: 'Pending HITL POs', value: tenantPos.filter((p) => p.status === 'PENDING_HITL').length, sub: 'Requires M-Buyer sign-off', tone: 'amber' },
            { label: '3-Way Match Alerts', value: tenantAnomalies.filter((a) => a.riskLevel === 'High').length, sub: 'Isolation Forest flagged', tone: 'rose' },
          ]}
        />

        <SubTabBar
          tabs={[
            { id: 'sales-bi', label: 'Sales & Demand BI Analytics' },
            { id: 'audit', label: portal === 'super-admin' ? 'HITL Audit Log' : 'Reports & Visibility' },
            { id: 'formats', label: 'Store Formats & Franchise (FEAT-017)' },
            { id: 'admins', label: 'Admin Management' },
            { id: 'stores', label: 'Store / Branch Setup' },
            { id: 'masters', label: 'Product Master' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />

        {activeTab === 'sales-bi' && (
          <SalesAnalyticsDashboard tenant={tenant} />
        )}

        {activeTab === 'formats' && (
          <div className="rounded border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-zinc-950">EBO / MBO / SIS / Franchise &amp; Consignment Formats (FEAT-017)</h2>
            <p className="mt-1 text-xs text-zinc-500">Multi-format store classification with Sale-or-Return (SOR) &amp; royalty settlement tracking.</p>
            <div className="mt-4 overflow-x-auto rounded border border-zinc-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
                  <tr>
                    <th className="px-3 py-2">Store</th>
                    <th className="px-3 py-2">Format</th>
                    <th className="px-3 py-2">Model</th>
                    <th className="px-3 py-2 text-right">MTD Sales</th>
                    <th className="px-3 py-2 text-right">Royalty / Margin</th>
                    <th className="px-3 py-2">Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono-num">
                  <tr><td className="px-3 py-2 font-sans font-medium">Store A · Mumbai Flagship</td><td className="px-3 py-2">EBO</td><td className="px-3 py-2 font-sans">COCO</td><td className="px-3 py-2 text-right">₹6,40,000</td><td className="px-3 py-2 text-right">0% (Owned)</td><td className="px-3 py-2 text-emerald-700">Auto-Posted</td></tr>
                  <tr><td className="px-3 py-2 font-sans font-medium">Store B · Pune Franchise</td><td className="px-3 py-2">FOFO</td><td className="px-3 py-2 font-sans">SOR Consignment</td><td className="px-3 py-2 text-right">₹4,15,000</td><td className="px-3 py-2 text-right">18% (₹74,700)</td><td className="px-3 py-2 text-amber-700">Pending Cycle</td></tr>
                  <tr><td className="px-3 py-2 font-sans font-medium">Shoppers Stop · Bengaluru</td><td className="px-3 py-2">SIS</td><td className="px-3 py-2 font-sans">MBO / Concession</td><td className="px-3 py-2 text-right">₹4,27,000</td><td className="px-3 py-2 text-right">26% (₹1,11,020)</td><td className="px-3 py-2 text-emerald-700">Reconciled</td></tr>
                </tbody>
              </table>
            </div>

            <DemandForecastAnalysisPanel
              tenant={tenant}
              forecasts={forecasts}
              onNotify={onNotify}
            />
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="rounded border border-zinc-200 bg-white">
            <div className="border-b border-zinc-200 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-zinc-950">
                {portal === 'super-admin' ? 'Platform Governance & HITL Audit Log' : 'Head Office — Central Allocation & Reports Roll-Up'}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Portal</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Decision</th>
                    <th className="px-4 py-3">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {auditLog.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-zinc-500">
                        No HITL actions logged yet in this session. Approve or hold an ML recommendation in Inventory, M-Buyer, or Finance.
                      </td>
                    </tr>
                  ) : (
                    auditLog.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-4 py-3 font-mono-num text-xs text-zinc-600">{entry.timestamp}</td>
                        <td className="px-4 py-3 font-medium text-zinc-900">{entry.portal}</td>
                        <td className="px-4 py-3 text-zinc-700">{entry.action}</td>
                        <td className="px-4 py-3"><StatusPill status={entry.decision} /></td>
                        <td className="px-4 py-3 text-xs text-zinc-600">{entry.actor}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <DemandForecastAnalysisPanel
              tenant={tenant}
              forecasts={forecasts}
              onNotify={onNotify}
            />
          </div>
        )}

        {activeTab === 'admins' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { name: 'Rahul Dey', role: 'Store Admin', scope: 'Store A, Store B' },
                { name: 'Priya Sen', role: 'Inventory Manager', scope: 'Central Warehouse + Godown' },
                { name: 'Amit Roy', role: 'Finance Controller', scope: 'All Stores (3-Way Match)' },
              ].map((u) => (
                <div key={u.name} className="rounded border border-zinc-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <RoleAvatar
                      portalId={inferRolePortalFromTitle(u.role)}
                      nameOverride={u.name}
                      roleOverride={u.role}
                      size="md"
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-950">{u.name}</p>
                      <p className="mt-0.5 text-xs font-medium text-zinc-700">{u.role}</p>
                    </div>
                  </div>
                  <p className="mt-2 font-mono-num text-xs text-zinc-500">Scope: {u.scope}</p>
                </div>
              ))}
            </div>
            <SuperAdminSecurityPanel onNotify={onNotify} />
          </div>
        )}

        {activeTab === 'stores' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[
              { name: 'Store A (Flagship)', type: 'Retail Store', terminals: 4 },
              { name: 'Store B (High St)', type: 'Retail Store', terminals: 3 },
              { name: 'Store C (Mall)', type: 'Retail Store', terminals: 3 },
              { name: 'Central Godown', type: 'Warehouse', terminals: 0 },
            ].map((s) => (
              <div key={s.name} className="rounded border border-zinc-200 bg-white p-4">
                <p className="text-sm font-semibold text-zinc-950">{s.name}</p>
                <p className="mt-1 text-xs text-zinc-500">{s.type}</p>
                <p className="mt-2 font-mono-num text-xs text-zinc-700">POS Terminals: {s.terminals}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'masters' && (
          <div className="rounded border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-zinc-950">Central Product Master ({tenant.name})</h2>
            <div className="mt-3 divide-y divide-zinc-100 text-xs">
              {tenantForecasts.map((f) => (
                <div key={f.id} className="flex items-center justify-between py-2.5">
                  <span className="font-mono-num font-semibold text-zinc-900">{f.sku} · {f.name}</span>
                  <span className="text-zinc-600">Primary Store: {f.store}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 03 & 11: Inventory & Planning
  if (portal === 'inventory' || portal === 'store-inventory' || portal === 'store-admin') {
    const highRiskCount = tenantForecasts.filter((f) => f.stockOutRisk === 'High').length;
    const totalGap = tenantForecasts.reduce((sum, f) => sum + f.stockOutGap, 0);
    const activeTab = getTab(portal, 'forecast');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Active SKUs', value: tenant.activeSkus.toLocaleString(), sub: `Scoped to ${tenant.storesCount} stores`, tone: 'neutral' },
            { label: 'High Stock-Out Risk', value: highRiskCount, sub: 'Immediate allocation / PO needed', tone: highRiskCount > 0 ? 'rose' : 'emerald' },
            { label: 'Unmet Demand Gap', value: `+${totalGap} pcs`, sub: 'W+1 True Demand vs Forecast', tone: 'amber' },
            { label: 'Avg ML Confidence', value: `${Math.round(tenantForecasts.reduce((s, f) => s + f.confidence, 0) / Math.max(1, tenantForecasts.length))}%`, sub: 'Prophet + LightGBM + XGBoost', tone: 'emerald' },
          ]}
        />

        <SubTabBar
          tabs={[
            { id: 'forecast', label: 'Forecast & Stock Gap (ML 1–4)' },
            { id: 'matrix', label: 'Apparel Matrix & Barcodes (FEAT-011)' },
            { id: 'vertical-policy', label: 'Vertical Policy & FEFO (FEAT-019)' },
            { id: 'wms', label: 'Bin/Rack WMS & Cycle Count (FEAT-015)' },
            { id: 'grn', label: 'GRN / GRC Receiving' },
            { id: 'allocation', label: 'Stock Allocation & Transfers' },
            { id: 'ledger', label: 'Stock Ledger / Movement' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />

        {activeTab === 'vertical-policy' && (
          <VerticalPolicyPanel
            tenant={tenant}
            batches={verticalBatches}
            onQuarantineBatch={onQuarantineBatch}
          />
        )}

        {activeTab === 'forecast' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-zinc-200 bg-zinc-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-zinc-900" />
                <span className="text-sm font-semibold text-zinc-950">
                  ML Models 01–04: Sales Forecast (Prophet+XGBoost) · Demand (LightGBM) · Reorder (RF) · Stock 30d (XGBoost)
                </span>
              </div>
              <span className="rounded border border-zinc-200 bg-white px-2.5 py-1 font-mono-num text-xs text-zinc-700">
                Tenant: {tenant.id}
              </span>
            </div>

            <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Store</th>
                    <th className="px-4 py-3 text-right">Sales Fcst</th>
                    <th className="px-4 py-3 text-right">True Demand</th>
                    <th className="px-4 py-3 text-right">Unmet Gap</th>
                    <th className="px-4 py-3 text-right">Day-30 Stock</th>
                    <th className="px-4 py-3">Risk</th>
                    <th className="px-4 py-3 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {tenantForecasts.map((f) => (
                    <tr key={f.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3 font-mono-num text-xs font-semibold text-zinc-900">{f.sku}</td>
                      <td className="px-4 py-3 font-medium text-zinc-900">{f.name}</td>
                      <td className="px-4 py-3 text-zinc-600">{f.store}</td>
                      <td className="px-4 py-3 text-right font-mono-num">{f.salesForecast}</td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold text-zinc-950">{f.trueDemand}</td>
                      <td className="px-4 py-3 text-right font-mono-num text-amber-700">+{f.stockOutGap}</td>
                      <td className="px-4 py-3 text-right font-mono-num">{f.day30Stock} pcs</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded border px-2 py-0.5 text-xs font-medium ${f.stockOutRisk === 'High' ? 'border-rose-300 bg-rose-50 text-rose-800' : f.stockOutRisk === 'Medium' ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-emerald-300 bg-emerald-50 text-emerald-800'}`}>
                          {f.stockOutRisk}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-xs text-zinc-700">{f.confidence}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <DemandForecastAnalysisPanel
              tenant={tenant}
              forecasts={forecasts}
              onNotify={onNotify}
            />
          </div>
        )}

        {activeTab === 'grn' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs">
            <h2 className="text-sm font-semibold text-zinc-950">GRN / GRC Receiving Queue</h2>
            <p className="mt-1 text-zinc-500">Purchase orders raised in M-Buyer flow here as expected GRN receipts.</p>
            <div className="mt-3 divide-y divide-zinc-100">
              {tenantPos.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5">
                  <span className="font-mono-num font-semibold">{p.sku} · {p.vendor}</span>
                  <span>Expected: {p.moqRoundedQty} pcs · <StatusPill status={p.status} /></span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'matrix' && (
          <div className="space-y-4">
            <div className="rounded border border-zinc-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">Apparel Style × Color × Size Matrix &amp; EAN-13 Generator</h2>
                  <p className="text-xs text-zinc-500">FEAT-011 · Generates variant SKUs, MRP bands, and printable hangtags scoped to {tenant.id}</p>
                </div>
                <span className="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono-num text-xs font-semibold">
                  {matrixColors.length * matrixSizes.length} Variant SKUs
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Parent Style Code</label>
                  <input
                    type="text"
                    value={matrixStyle}
                    onChange={(e) => setMatrixStyle(e.target.value)}
                    className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 font-mono-num text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">MRP (₹ Incl. GST)</label>
                  <input
                    type="number"
                    value={matrixMrp}
                    onChange={(e) => setMatrixMrp(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 font-mono-num text-xs"
                  />
                </div>
                <div>
                  <span className="block text-xs font-medium text-zinc-700">Colors</span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {['Navy', 'White', 'Olive'].map((col) => {
                      const active = matrixColors.includes(col);
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() =>
                            setMatrixColors((prev) =>
                              active && prev.length > 1 ? prev.filter((c) => c !== col) : active ? prev : [...prev, col],
                            )
                          }
                          className={`rounded border px-2 py-1 text-xs ${active ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300 bg-white text-zinc-700'}`}
                        >
                          {col}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <span className="block text-xs font-medium text-zinc-700">Sizes</span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {['S', 'M', 'L', 'XL'].map((sz) => {
                      const active = matrixSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setMatrixSizes((prev) =>
                              active && prev.length > 1 ? prev.filter((s) => s !== sz) : active ? prev : [...prev, sz],
                            )
                          }
                          className={`rounded border px-2 py-1 text-xs ${active ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300 bg-white text-zinc-700'}`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto rounded border border-zinc-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
                    <tr>
                      <th className="px-3 py-2">Variant SKU</th>
                      <th className="px-3 py-2">Color</th>
                      <th className="px-3 py-2">Size</th>
                      <th className="px-3 py-2">EAN-13 Barcode</th>
                      <th className="px-3 py-2 text-right">MRP</th>
                      <th className="px-3 py-2 text-right">GST Slab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 font-mono-num">
                    {matrixColors.flatMap((col, ci) =>
                      matrixSizes.map((sz, si) => {
                        const sku = `${matrixStyle}-${col.slice(0, 3).toUpperCase()}-${sz}`;
                        const ean = `8901024${String(ci * 10 + si + 11).padStart(5, '0')}9`;
                        const gstRate = matrixMrp > 1000 ? '12%' : '5%';
                        return (
                          <tr key={sku}>
                            <td className="px-3 py-2 font-semibold text-zinc-900">{sku}</td>
                            <td className="px-3 py-2 font-sans">{col}</td>
                            <td className="px-3 py-2">{sz}</td>
                            <td className="px-3 py-2 text-zinc-600">{ean}</td>
                            <td className="px-3 py-2 text-right">₹{matrixMrp.toLocaleString('en-IN')}</td>
                            <td className="px-3 py-2 text-right">{gstRate}</td>
                          </tr>
                        );
                      }),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wms' && (
          <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">Warehouse Bin/Rack WMS, Picklists &amp; FIFO Ageing (FEAT-015)</h2>
              <p className="text-xs text-zinc-500">Zone → Aisle → Rack → Bin put-away, wave picklists, and blind cycle count variance tracking.</p>
            </div>
            <div className="overflow-x-auto rounded border border-zinc-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
                  <tr>
                    <th className="px-3 py-2">Bin Location</th>
                    <th className="px-3 py-2">SKU</th>
                    <th className="px-3 py-2 text-right">On-Hand</th>
                    <th className="px-3 py-2 text-right">Capacity</th>
                    <th className="px-3 py-2">FIFO Age Bucket</th>
                    <th className="px-3 py-2">Cycle Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono-num">
                  <tr><td className="px-3 py-2 font-semibold">Z1-A02-R04-B1</td><td className="px-3 py-2">SKU-101</td><td className="px-3 py-2 text-right">240</td><td className="px-3 py-2 text-right">300</td><td className="px-3 py-2 text-emerald-700">0–30 days</td><td className="px-3 py-2">Verified (0 var)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold">Z1-A03-R01-B2</td><td className="px-3 py-2">SKU-205</td><td className="px-3 py-2 text-right">145</td><td className="px-3 py-2 text-right">200</td><td className="px-3 py-2 text-amber-700">31–60 days</td><td className="px-3 py-2 text-amber-700">-2 pcs (HITL)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold">Z2-A01-R02-B4</td><td className="px-3 py-2">SKU-309</td><td className="px-3 py-2 text-right">60</td><td className="px-3 py-2 text-right">150</td><td className="px-3 py-2 text-rose-700">90+ days (Markdown)</td><td className="px-3 py-2">Verified (0 var)</td></tr>
                </tbody>
              </table>
            </div>

            <DemandForecastAnalysisPanel
              tenant={tenant}
              forecasts={forecasts}
              onNotify={onNotify}
            />
          </div>
        )}

        {activeTab === 'allocation' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {['Godown → Store A (120 pcs)', 'Godown → Store B (80 pcs)', 'Store C → Store B (40 pcs)'].map((tr) => (
              <div key={tr} className="rounded border border-zinc-200 bg-white p-4 text-xs font-medium text-zinc-900">
                {tr}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'ledger' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs">
            <h2 className="text-sm font-semibold text-zinc-950">Shared Stock Ledger / Movement</h2>
            <div className="mt-3 space-y-2 font-mono-num text-zinc-700">
              <p>+400 pcs · GRN-901 · SKU-101 · Central Godown</p>
              <p>-12 pcs · POS-SALE · SKU-101 · Store A</p>
              <p>-40 pcs · TRANSFER-OUT · SKU-205 · Store C → Store B</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 02: M-Buyer
  if (portal === 'm-buyer') {
    const pendingPoCount = tenantPos.filter((p) => p.status === 'PENDING_HITL').length;
    const pendingPoVal = tenantPos.filter((p) => p.status === 'PENDING_HITL').reduce((s, p) => s + p.totalValue, 0);
    const activeTab = getTab(portal, 'po-queue');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Pending PO Approvals', value: pendingPoCount, sub: 'WRITE_WITH_HITL gate', tone: 'amber' },
            { label: 'Queued PO Value', value: `₹${pendingPoVal.toLocaleString('en-IN')}`, sub: 'MOQ-rounded recommendations', tone: 'neutral' },
            { label: 'Fabric Orders Queued', value: tenantFabric.filter((f) => f.status === 'PENDING_HITL').length, sub: 'Includes RF waste buffer', tone: 'neutral' },
            { label: 'Top Vendor Score', value: `${tenantVendors[0]?.score ?? 0}/100`, sub: tenantVendors[0]?.vendor ?? 'N/A', tone: 'emerald' },
          ]}
        />

        <SubTabBar
          tabs={[
            { id: 'po-queue', label: 'Purchase Orders & Fabric ML' },
            { id: 'vendors', label: 'Vendor Directory' },
            { id: 'catalogue', label: 'Catalogue Comparison' },
            { id: 'plans', label: 'Buying Plans' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />

        {activeTab === 'po-queue' && (
          <div className="space-y-6">
            <div className="rounded border border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">Model 05: Purchase Quantity Recommendations (WRITE_WITH_HITL)</h2>
                  <p className="text-xs text-zinc-500">Rule-based MOQ & budget optimization layered over LightGBM demand forecasts</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Vendor</th>
                      <th className="px-4 py-3 text-right">Net Req</th>
                      <th className="px-4 py-3 text-right">Suggested PO</th>
                      <th className="px-4 py-3 text-right">Total Value</th>
                      <th className="px-4 py-3">Route</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">HITL Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {tenantPos.map((po) => (
                      <tr key={po.id}>
                        <td className="px-4 py-3 font-mono-num text-xs font-semibold">{po.sku}</td>
                        <td className="px-4 py-3 font-medium">{po.vendor}</td>
                        <td className="px-4 py-3 text-right font-mono-num">{po.netRequirement}</td>
                        <td className="px-4 py-3 text-right font-mono-num font-semibold">{po.moqRoundedQty} pcs</td>
                        <td className="px-4 py-3 text-right font-mono-num">₹{po.totalValue.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-xs text-zinc-600">{po.route}</td>
                        <td className="px-4 py-3"><StatusPill status={po.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button type="button" onClick={() => onPoDecision(po.id, 'APPROVED')} className="min-h-[44px] rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">
                              Approve PO
                            </button>
                            <button type="button" onClick={() => onPoDecision(po.id, 'OVERRIDDEN')} className="min-h-[44px] rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100">
                              Override
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded border border-zinc-200 bg-white">
                <div className="border-b border-zinc-200 px-5 py-3.5">
                  <h2 className="text-sm font-semibold text-zinc-950">Model 07: Fabric Order + Waste Buffer (Random Forest)</h2>
                </div>
                <div className="divide-y divide-zinc-100">
                  {tenantFabric.map((f) => (
                    <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <p className="text-sm font-semibold text-zinc-900">{f.style} · {f.fabric}</p>
                        <p className="font-mono-num text-xs text-zinc-600">
                          Base {f.baseQtyM}m + {f.predictedWastePct}% waste ({f.wasteBufferM}m) = <strong>{f.orderQtyM}m</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={f.status} />
                        <button type="button" onClick={() => onFabricDecision(f.id, 'APPROVED')} className="min-h-[44px] rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-100">
                          Approve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded border border-zinc-200 bg-white">
                <div className="border-b border-zinc-200 px-5 py-3.5">
                  <h2 className="text-sm font-semibold text-zinc-950">Model 06: Vendor Performance Scoring (0–100)</h2>
                </div>
                <div className="divide-y divide-zinc-100">
                  {tenantVendors.map((v) => (
                    <div key={v.id} className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-sm font-semibold text-zinc-900">#{v.rank} {v.vendor}</p>
                        <p className="font-mono-num text-xs text-zinc-600">On-Time {v.onTimePct}% · Fill {v.fillRatePct}% · Reject {v.rejectPct}%</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono-num text-lg font-bold text-zinc-950">{v.score}/100</p>
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-800">{v.tier}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vendors' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {tenantVendors.map((v) => (
              <div key={v.id} className="rounded border border-zinc-200 bg-white p-4">
                <p className="text-sm font-semibold text-zinc-950">{v.vendor}</p>
                <p className="mt-1 font-mono-num text-xs text-zinc-600">Tier: {v.tier} · Score: {v.score}/100</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'catalogue' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs">
            <h2 className="text-sm font-semibold text-zinc-950">Catalogue Comparison (Unit Cost & MOQ)</h2>
            <div className="mt-3 space-y-2 font-mono-num text-zinc-700">
              <p>SKU-101 · Apex Textiles: ₹250/pc (MOQ 200) vs Fabrico Mills: ₹262/pc (MOQ 100)</p>
              <p>SKU-308 · Vastra Mills: ₹90/pc (MOQ 500) vs Kolkata Trims: ₹96/pc (MOQ 250)</p>
            </div>
          </div>
        )}

        {activeTab === 'plans' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs">
            <h2 className="text-sm font-semibold text-zinc-950">Seasonal Buying Plan</h2>
            <p className="mt-1 font-mono-num text-zinc-700">Q4 Budget: ₹12,00,000 · Committed: ₹6,45,000 · Remaining: ₹5,55,000</p>
          </div>
        )}
      </div>
    );
  }

  // 04: Finance
  if (portal === 'finance') {
    const activeTab = getTab(portal, 'match');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'High-Risk Holds', value: tenantAnomalies.filter((a) => a.riskLevel === 'High').length, sub: 'Auto-payment blocked', tone: 'rose' },
            { label: 'Pending 3-Way Review', value: tenantAnomalies.filter((a) => a.status === 'PENDING_HITL').length, sub: 'PO-GRC-GRN-Invoice queue', tone: 'amber' },
            { label: 'Clean Matches', value: tenantAnomalies.filter((a) => a.riskLevel === 'Low').length, sub: 'Cleared for settlement', tone: 'emerald' },
            { label: 'Peak Anomaly Score', value: Math.max(0, ...tenantAnomalies.map((a) => a.anomalyScore)).toFixed(2), sub: 'Isolation Forest threshold 0.70', tone: 'neutral' },
          ]}
        />

        <SubTabBar
          tabs={[
            { id: 'match', label: 'Invoices & 3-Way Match (ML 9–10)' },
            { id: 'gst', label: 'GST, E-Invoice & E-Way Bill (FEAT-012)' },
            { id: 'gl-margin', label: 'GL, FIFO COGS & Margin Rules (FEAT-016)' },
            { id: 'notes', label: 'Debit / Credit Notes' },
            { id: 'vouchers', label: 'Vouchers' },
            { id: 'revenue', label: 'Revenue Reports' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />

        {activeTab === 'match' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                <strong>Models 09 &amp; 10 Active:</strong> Isolation Forest 3-Way Match (PO-GRC-GRN-Invoice) &amp; Duplicate Hash Fraud Guard.
              </span>
            </div>
            <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">PO / Invoice</th>
                    <th className="px-4 py-3">Vendor</th>
                    <th className="px-4 py-3">Variances</th>
                    <th className="px-4 py-3 text-right">Anomaly Score</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">HITL Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {tenantAnomalies.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-mono-num text-xs">
                        <div className="font-semibold text-zinc-950">{a.invoiceNo}</div>
                        <div className="text-zinc-500">{a.poNo}</div>
                      </td>
                      <td className="px-4 py-3 font-medium">{a.vendor}</td>
                      <td className="px-4 py-3 font-mono-num text-xs">Qty {a.qtyVariancePoGrn} · Price {a.priceVariancePct}</td>
                      <td className="px-4 py-3 text-right font-mono-num font-bold text-zinc-950">{a.anomalyScore.toFixed(2)}</td>
                      <td className="px-4 py-3 text-xs text-zinc-700">{a.reason}</td>
                      <td className="px-4 py-3"><StatusPill status={a.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button type="button" onClick={() => onAnomalyDecision(a.id, 'HELD')} className="min-h-[44px] rounded bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800">
                            Hold Pay
                          </button>
                          <button type="button" onClick={() => onAnomalyDecision(a.id, 'APPROVED')} className="min-h-[44px] rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100">
                            Clear
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <DemandForecastAnalysisPanel
              tenant={tenant}
              forecasts={forecasts}
              onNotify={onNotify}
            />
          </div>
        )}

        {activeTab === 'gst' && (() => {
          const isIntra = gstOrigin === gstDest;
          const taxRate = 0.12;
          const totalTax = Math.round(gstAmount * taxRate);
          const cgst = isIntra ? Math.round(totalTax / 2) : 0;
          const sgst = isIntra ? totalTax - cgst : 0;
          const igst = isIntra ? 0 : totalTax;
          const ewbRequired = gstAmount + totalTax >= 50000;
          return (
            <div className="space-y-4">
              <div className="rounded border border-zinc-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-zinc-950">Indian GST, E-Invoice (IRN) &amp; E-Way Bill Engine (FEAT-012)</h2>
                <p className="mt-1 text-xs text-zinc-500">Auto-computes CGST+SGST vs. IGST from GSTIN state codes and flags E-Way Bill threshold (≥ ₹50,000).</p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Origin Store/Warehouse State</label>
                    <select value={gstOrigin} onChange={(e) => setGstOrigin(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 text-xs">
                      <option>MH (27)</option>
                      <option>KA (29)</option>
                      <option>DL (07)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Destination State</label>
                    <select value={gstDest} onChange={(e) => setGstDest(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 text-xs">
                      <option>KA (29)</option>
                      <option>MH (27)</option>
                      <option>DL (07)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Taxable Value (₹ · HSN 6205 @ 12%)</label>
                    <input type="number" value={gstAmount} onChange={(e) => setGstAmount(Number(e.target.value) || 0)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 font-mono-num text-xs" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-[11px] text-zinc-500">Supply Type</div>
                    <div className="mt-1 font-mono-num text-xs font-bold text-zinc-950">{isIntra ? 'INTRA-STATE' : 'INTER-STATE'}</div>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-[11px] text-zinc-500">CGST (6%)</div>
                    <div className="mt-1 font-mono-num text-xs font-bold text-zinc-950">₹{cgst.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-[11px] text-zinc-500">SGST (6%)</div>
                    <div className="mt-1 font-mono-num text-xs font-bold text-zinc-950">₹{sgst.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-[11px] text-zinc-500">IGST (12%)</div>
                    <div className="mt-1 font-mono-num text-xs font-bold text-zinc-950">₹{igst.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-[11px] text-zinc-500">E-Way Bill</div>
                    <div className={`mt-1 font-mono-num text-xs font-bold ${ewbRequired ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {ewbRequired ? 'REQUIRED (≥₹50k)' : 'NOT REQUIRED'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {activeTab === 'gl-margin' && (
          <div className="space-y-4">
            <div className="rounded border border-zinc-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-zinc-950">Retail General Ledger, FIFO COGS &amp; Procurement Margin Guardrails (FEAT-016)</h2>
              <p className="mt-1 text-xs text-zinc-500">Blocks/flags POs below category target margin and auto-posts FIFO COGS + Store Petty Cash to GL.</p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 font-mono-num text-xs">
                <div className="rounded border border-zinc-200 bg-zinc-50 p-3"><div className="text-zinc-500">FIFO Inventory Valuation</div><div className="mt-1 font-bold text-zinc-950">₹42,80,000</div></div>
                <div className="rounded border border-zinc-200 bg-zinc-50 p-3"><div className="text-zinc-500">Store Petty Cash (MTD)</div><div className="mt-1 font-bold text-zinc-950">₹18,450</div></div>
                <div className="rounded border border-rose-200 bg-rose-50 p-3"><div className="text-rose-700">Margin Guardrail Alerts</div><div className="mt-1 font-bold text-rose-900">1 PO Below 35% Floor</div></div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs font-mono-num text-zinc-700">
            <h2 className="font-sans text-sm font-semibold text-zinc-950">Debit &amp; Credit Notes</h2>
            <p className="mt-2">DN-204 · LoomCraft Ltd · -₹650 (Shortage GRC)</p>
            <p className="mt-1">CN-118 · Apex Textiles · +₹1,200 (Early settlement rebate)</p>
          </div>
        )}

        {activeTab === 'vouchers' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs font-mono-num text-zinc-700">
            <h2 className="font-sans text-sm font-semibold text-zinc-950">Payment Vouchers</h2>
            <p className="mt-2">VCH-8812 · Vendor Payment · -₹8,200 (NEFT Cleared)</p>
          </div>
        )}

        {activeTab === 'revenue' && (
          <div className="space-y-6">
            <div className="rounded border border-zinc-200 bg-white p-5 text-xs font-mono-num text-zinc-700">
              <h2 className="font-sans text-sm font-semibold text-zinc-950">Revenue &amp; P&amp;L Summary</h2>
              <p className="mt-2">Gross Sales (MTD): ₹14,82,000 · COGS: ₹8,90,000 · Net Margin: 39.9%</p>
            </div>
            <FinanceStatementsPanel />
          </div>
        )}
      </div>
    );
  }

  // 05: Cashier / POS
  if (portal === 'pos') {
    const activeTab = getTab(portal, 'billing');
    const cartTotal = posCart.reduce((s, item) => s + item.price * item.qty, 0);
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Shift Sales (Today)', value: '₹48.2K', sub: 'Real-time store ledger sync', tone: 'emerald' },
            { label: 'Footfall / Bills', value: 162, sub: `Current Cart ₹${cartTotal.toLocaleString('en-IN')}`, tone: 'neutral' },
            { label: 'Returns Processed', value: 3, sub: 'Synced to Finance & Stock', tone: 'amber' },
            { label: 'ALS Inference Latency', value: '< 100ms', sub: 'Model 11 + Apriori rules', tone: 'emerald' },
          ]}
        />

        <SubTabBar
          tabs={[
            { id: 'billing', label: 'Point of Sale & ALS' },
            { id: 'promos-offline', label: 'Promos, Multi-Tender & Offline (FEAT-013)' },
            { id: 'shift', label: 'Shift & Drawer Summary' },
            { id: 'customers', label: 'Customer Lookup' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />

        {activeTab === 'billing' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded border border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-zinc-900" />
                  <h2 className="text-sm font-semibold text-zinc-950">Active POS Bill &amp; ALS Upsell</h2>
                </div>
                <span className="font-mono-num text-sm font-bold text-zinc-950">Total: ₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="divide-y divide-zinc-100 p-4">
                {posCart.map((c) => (
                  <div key={c.sku} className="flex items-center justify-between py-2 text-xs">
                    <span className="font-medium text-zinc-900">{c.name} ({c.qty})</span>
                    <span className="font-mono-num font-semibold">₹{c.price * c.qty}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-zinc-200 px-5 py-3 text-xs font-semibold text-zinc-700">Model 11: Add Recommended Upsell</div>
              <div className="divide-y divide-zinc-100">
                {POS_RECOMMENDATIONS.map((r) => (
                  <div key={r.sku} className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">#{r.rank} {r.product}</p>
                      <p className="text-xs text-zinc-500">{r.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPosCart((prev) => [...prev, { sku: r.sku, name: r.product, price: r.price, qty: 1 }])}
                      className="min-h-[44px] rounded border border-zinc-300 px-3 py-1.5 font-mono-num text-xs font-semibold hover:bg-zinc-50"
                    >
                      + ₹{r.price}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded border border-zinc-200 bg-white">
              <div className="border-b border-zinc-200 px-5 py-3.5">
                <h2 className="text-sm font-semibold text-zinc-950">Model 08: Basket Analysis (Apriori Rules)</h2>
              </div>
              <div className="divide-y divide-zinc-100">
                {BASKET_RULES.map((b) => (
                  <div key={`${b.itemA}-${b.itemB}`} className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-sm font-medium text-zinc-900">{b.itemA} → <span className="font-semibold">{b.itemB}</span></p>
                      <p className="font-mono-num text-xs text-zinc-500">Support {b.supportPct}% · Confidence {b.confidencePct}%</p>
                    </div>
                    <span className="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono-num text-xs font-semibold text-zinc-900">
                      Lift {b.lift}x
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'promos-offline' && (() => {
          const promoDiscount = cartTotal >= 2000 ? 300 : 0;
          const netPayable = Math.max(0, cartTotal - promoDiscount);
          const tenderSum = tenderCash + tenderUpi + tenderCreditNote;
          const balanced = tenderSum === netPayable;
          return (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <h2 className="text-sm font-semibold text-zinc-950">Promotions &amp; Multi-Tender Split (FEAT-013)</h2>
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono-num text-xs font-semibold text-emerald-800">
                    {promoDiscount > 0 ? 'PROMO: ₹300 OFF (≥₹2,000)' : 'Add ₹' + (2000 - cartTotal) + ' for ₹300 Off'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 font-mono-num text-xs">
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-zinc-500">Gross Cart</div>
                    <div className="mt-1 font-bold text-zinc-950">₹{cartTotal.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-zinc-500">Promo Disc.</div>
                    <div className="mt-1 font-bold text-emerald-700">-₹{promoDiscount}</div>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                    <div className="text-zinc-500">Net Payable</div>
                    <div className="mt-1 font-bold text-zinc-950">₹{netPayable.toLocaleString('en-IN')}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-medium text-zinc-700">Cash (₹)</label>
                    <input type="number" value={tenderCash} onChange={(e) => setTenderCash(Number(e.target.value) || 0)} className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 font-mono-num" />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700">UPI (₹)</label>
                    <input type="number" value={tenderUpi} onChange={(e) => setTenderUpi(Number(e.target.value) || 0)} className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 font-mono-num" />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700">Credit Note / GV (₹)</label>
                    <input type="number" value={tenderCreditNote} onChange={(e) => setTenderCreditNote(Number(e.target.value) || 0)} className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 font-mono-num" />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className={`font-mono-num text-xs font-semibold ${balanced ? 'text-emerald-700' : 'text-rose-700'}`}>
                    Tendered: ₹{tenderSum.toLocaleString('en-IN')} {balanced ? '(Balanced)' : `(Diff: ₹${netPayable - tenderSum})`}
                  </span>
                  <button
                    type="button"
                    disabled={!balanced}
                    onClick={() => {
                      if (posOffline) {
                        setOfflineBills((prev) => [
                          ...prev,
                          {
                            id: `OFF-${1001 + prev.length}`,
                            total: netPayable,
                            tenders: `Cash ₹${tenderCash} + UPI ₹${tenderUpi} + CN ₹${tenderCreditNote}`,
                          },
                        ]);
                      }
                    }}
                    className="rounded bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    {posOffline ? 'Queue Offline Bill' : 'Complete Split Checkout'}
                  </button>
                </div>
              </div>

              <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-950">Offline-First POS Bill Queue</h2>
                    <p className="text-xs text-zinc-500">Simulates Zwing/Ginesys offline billing when store internet drops.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPosOffline((v) => !v)}
                    className={`rounded border px-3 py-1 text-xs font-semibold ${posOffline ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-emerald-300 bg-emerald-50 text-emerald-900'}`}
                  >
                    {posOffline ? 'Offline Mode: ON' : 'Online Mode'}
                  </button>
                </div>
                <div className="divide-y divide-zinc-100 text-xs font-mono-num">
                  {offlineBills.length === 0 ? (
                    <p className="py-4 text-zinc-500">All bills synced to Central Ledger.</p>
                  ) : (
                    offlineBills.map((b) => (
                      <div key={b.id} className="flex items-center justify-between py-2.5">
                        <span className="font-semibold text-zinc-900">{b.id} · ₹{b.total.toLocaleString('en-IN')}</span>
                        <span className="text-zinc-600">{b.tenders}</span>
                      </div>
                    ))
                  )}
                </div>
                {offlineBills.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPosOffline(false);
                      setOfflineBills([]);
                    }}
                    className="rounded border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50"
                  >
                    Reconnect &amp; Sync {offlineBills.length} Queued Bill(s)
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {activeTab === 'shift' && (
          <SalesOrdersAndShiftPanel
            tenant={tenant}
            salesOrders={salesOrders}
            shifts={cashierShifts}
            onConvertQuote={onConvertQuote}
            onCloseShift={onCloseShift}
          />
        )}

        {activeTab === 'customers' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded border border-zinc-200 bg-white p-5 text-xs">
              <h2 className="text-sm font-semibold text-zinc-950">POS Customer Record</h2>
              <p className="mt-2 font-medium text-zinc-900">AS · Anita Sharma · 14 visits · Last purchase 3 days ago · VIP</p>
              <p className="mt-2 text-zinc-500">Avg Bill Time: 42s · Basket Attach Rate: 28%</p>
            </div>
            <div className="rounded border border-zinc-200 bg-white p-5">
              <h2 className="mb-2 text-sm font-semibold text-zinc-950">Hourly POS Checkout Velocity</h2>
              <HourlyPosChart />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Vendor Portal
  if (portal === 'vendor') {
    const totalPoValue = tenantPos.reduce((s, p) => s + p.totalValue, 0);
    const activeTab = getTab(portal, 'orders');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Open / Queued POs', value: tenantPos.length, sub: 'Synced with M-Buyer', tone: 'neutral' },
            { label: 'Total PO Value', value: `₹${totalPoValue.toLocaleString('en-IN')}`, sub: 'Linked to 3-way match', tone: 'emerald' },
            { label: 'Partner Plan', value: 'PREMIUM', sub: '25 images · 90d visibility', tone: 'emerald' },
            { label: 'Business Network', value: 'Unlimited', sub: 'B2B trade + Finance export', tone: 'neutral' },
          ]}
        />

        <SubTabBar
          tabs={[
            { id: 'orders', label: 'POs & GRN Submissions' },
            { id: 'catalogue', label: 'Catalogue (25 Images)' },
            { id: 'network', label: 'B2B Business Network' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />

        {activeTab === 'orders' && (
          <div className="rounded border border-zinc-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-zinc-900" />
              <h2 className="text-sm font-semibold text-zinc-950">Vendor Self-Service Portal ({tenant.name})</h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {tenantPos.map((p) => (
                <div key={p.id} className="rounded border border-zinc-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-semibold">{p.sku}</span>
                    <StatusPill status={p.status} />
                  </div>
                  <p className="mt-2 text-sm font-medium text-zinc-900">{p.vendor}</p>
                  <p className="font-mono-num text-xs text-zinc-600">Qty: {p.moqRoundedQty} pcs · ₹{p.totalValue.toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'catalogue' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs text-zinc-700">
            <h2 className="text-sm font-semibold text-zinc-950">Catalogue &amp; Visibility</h2>
            <p className="mt-2">Active Plan: PREMIUM · 18 / 25 catalogue images used · 90-day visibility active.</p>
          </div>
        )}

        {activeTab === 'network' && (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs text-zinc-700">
            <h2 className="text-sm font-semibold text-zinc-950">Connected Retailers &amp; B2B Network</h2>
            <p className="mt-2">Approved Retailers: Citimart, Raphaaa · Vendor-to-Vendor B2B Trading: Enabled.</p>
          </div>
        )}
      </div>
    );
  }

  // 06: Design & Pattern
  if (portal === 'design-pattern') {
    const activeTab = getTab(portal, 'samples');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Active Styles', value: 3, sub: 'Concept → Tech Pack', tone: 'neutral' },
            { label: 'Samples Approved', value: 2, sub: 'Ready for Production', tone: 'emerald' },
            { label: 'Pending Review', value: 1, sub: 'Proto Sample (Kurta-108)', tone: 'amber' },
            { label: 'Tech Packs Locked', value: 2, sub: 'Zero re-entry handoff', tone: 'emerald' },
          ]}
        />
        <SubTabBar
          tabs={[
            { id: 'samples', label: 'Sample Approval & Release' },
            { id: 'tech-pack', label: 'Tech Pack & BOM' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />
        {activeTab === 'samples' ? (
          <div className="rounded border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-zinc-950">06 · Design &amp; Pattern Approval ({tenant.name})</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { style: 'Shirt-102', stage: 'Pattern Approved', gsm: 'Cotton GSM180', status: 'APPROVED' as HitlStatus },
                { style: 'Kurta-108', stage: 'Proto Sample Review', gsm: 'Linen GSM200', status: 'PENDING_HITL' as HitlStatus },
                { style: 'Chino-205', stage: 'Fit & Tech Pack Locked', gsm: 'Twill GSM260', status: 'APPROVED' as HitlStatus },
              ].map((item) => (
                <div key={item.style} className="rounded border border-zinc-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-semibold">{item.style}</span>
                    <StatusPill status={item.status} />
                  </div>
                  <p className="mt-2 text-sm font-medium text-zinc-900">{item.stage}</p>
                  <p className="text-xs text-zinc-500">{item.gsm}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded border border-zinc-200 bg-white p-5 text-xs font-mono-num text-zinc-700">
            <h2 className="font-sans text-sm font-semibold text-zinc-950">Tech Pack &amp; BOM</h2>
            <p className="mt-2">Shirt-102: 1.35m Cotton GSM180 + 8 Buttons + Interlining · Handed off to Production.</p>
          </div>
        )}
      </div>
    );
  }

  // 07: Production & Job Work (Opt-In)
  if (portal === 'production-jobwork') {
    const activeTab = getTab(portal, 'orders');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Opt-In Status', value: jobWorkOptIn ? 'Enabled' : 'Disabled', sub: 'No extra tier charge', tone: jobWorkOptIn ? 'emerald' : 'amber' },
            { label: 'Active Job Orders', value: 2, sub: 'JW-118 · JW-119', tone: 'neutral' },
            { label: 'Units Received', value: '310 pcs', sub: 'Reconciled against fabric', tone: 'emerald' },
            { label: 'QC / Pending', value: '90 pcs', sub: 'Daily floor log active', tone: 'amber' },
          ]}
        />
        <SubTabBar
          tabs={[
            { id: 'orders', label: 'Job Work Orders & Floor Log' },
            { id: 'receipts', label: 'Production Receipts' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />
        <div className="rounded border border-zinc-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">07 · Production &amp; Job Work (Opt-In Module)</h2>
              <p className="mt-1 text-xs text-zinc-500">Job-work orders to external workers, daily floor logs, and receipts.</p>
            </div>
            <button
              type="button"
              onClick={() => setJobWorkOptIn((v) => !v)}
              className="min-h-[44px] rounded border border-zinc-300 bg-zinc-50 px-3 py-1.5 font-mono-num text-xs font-medium text-zinc-900"
            >
              HQ Opt-In: {jobWorkOptIn ? 'Enabled' : 'Disabled'}
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded border border-zinc-200 p-4">
              <p className="font-mono-num text-xs font-semibold text-zinc-700">JW-118 · Stitching (80%)</p>
              <p className="mt-1 text-sm font-medium text-zinc-950">400 pcs Men&apos;s Formal Shirt (SKU-101)</p>
              <p className="mt-1 text-xs text-zinc-500">Issued: 540m Cotton · Received: 310 pcs · Pending: 90 pcs</p>
            </div>
            <div className="rounded border border-zinc-200 p-4">
              <p className="font-mono-num text-xs font-semibold text-zinc-700">JW-119 · Finishing (35%)</p>
              <p className="mt-1 text-sm font-medium text-zinc-950">200 pcs Linen Kurta (SKU-308)</p>
              <p className="mt-1 text-xs text-zinc-500">Issued: 676m Linen · Status: {activeTab === 'receipts' ? 'Awaiting Final GRN' : 'Floor Log Active'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 09: Marketing
  if (portal === 'marketing') {
    const activeTab = getTab(portal, 'campaigns');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Active Campaigns', value: 3, sub: 'POS + SMS + Email', tone: 'neutral' },
            { label: 'Total Redemptions', value: '2,630', sub: 'Live POS bill feedback', tone: 'emerald' },
            { label: 'Avg AOV Uplift', value: '+18.4%', sub: 'FESTIVE20 top performer', tone: 'emerald' },
            { label: 'POS Coupon Sync', value: 'Live', sub: 'Zero manual reconciliation', tone: 'emerald' },
          ]}
        />
        <SubTabBar
          tabs={[
            { id: 'campaigns', label: 'Campaigns & Offers' },
            { id: 'redemptions', label: 'POS Redemptions' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />
        <div className="rounded border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-zinc-950">09 · Marketing ({tenant.name})</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { code: 'FESTIVE20', channel: 'SMS + POS', redemptions: '312 this week', uplift: '20% Off' },
              { code: 'LOYALTY2X', channel: 'App + Email', redemptions: '860 total', uplift: '+12.1% Repeat' },
              { code: 'CLEARANCE30', channel: 'Store End-Cap', redemptions: '530 total', uplift: '-24% Aging Stock' },
            ].map((c) => (
              <div key={c.code} className="rounded border border-zinc-200 p-4">
                <span className="font-mono-num text-xs font-bold text-zinc-950">{c.code}</span>
                <p className="mt-1 text-xs text-zinc-500">{c.channel}</p>
                <p className="mt-2 font-mono-num text-sm font-semibold text-emerald-700">{c.redemptions} · {c.uplift}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 10: Customer CRM
  if (portal === 'customer-crm') {
    const activeTab = getTab(portal, 'profiles');
    return (
      <div className="space-y-6">
        <KpiStrip
          items={[
            { label: 'Champions (RFM)', value: '1,420', sub: 'VIP loyalty tier', tone: 'emerald' },
            { label: 'At-Risk Churn', value: 318, sub: 'Win-back ₹500 queued', tone: 'amber' },
            { label: 'New POS Signups', value: 612, sub: 'Linked to POS bills', tone: 'neutral' },
            { label: 'Repeat Purchase Rate', value: '64.2%', sub: '↑ +4.1% vs last month', tone: 'emerald' },
          ]}
        />
        <SubTabBar
          tabs={[
            { id: 'profiles', label: 'Customer Profiles & RFM' },
            { id: 'loyalty', label: 'Follow-Ups & Lucky Draw' },
          ]}
          active={activeTab}
          onChange={(id) => setTab(portal, id)}
        />
        <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-950">10 · Customer CRM ({tenant.name})</h2>
          <CrmRfmChart />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { segment: 'AS · Anita Sharma (VIP)', count: '14 visits', action: 'Last purchase 3 days ago' },
              { segment: 'At-Risk Churn Segment', count: '318', action: 'Win-back ₹500 voucher queued' },
              { segment: 'New POS Signups', count: '612', action: '7-day feedback NPS check' },
            ].map((s) => (
              <div key={s.segment} className="rounded border border-zinc-200 p-4">
                <p className="text-sm font-semibold text-zinc-950">{s.segment}</p>
                <p className="mt-1 font-mono-num text-xl font-bold text-zinc-900">{s.count}</p>
                <p className="mt-1 text-xs text-zinc-600">{s.action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 10B: Staff Management & Retail HRMS (FEAT-024)
  if (portal === 'staff-management') {
    return (
      <StaffManagementView
        tenant={tenant}
        staff={staffMembers}
        leaves={leaveRequests}
        onAddStaff={onAddStaff}
        onUpdateStaff={onUpdateStaff}
        onLeaveDecision={onLeaveDecision}
        onNotify={onNotify}
      />
    );
  }

  // 11: SOP & Store Compliance (FEAT-018)
  if (portal === 'sop-compliance') {
    return (
      <SopComplianceView
        tenant={tenant}
        checklists={sopChecklists}
        onToggleItem={onToggleSopItem}
        onTogglePhoto={onToggleSopPhoto}
        onUpdateStatus={onUpdateSopStatus}
        onNotify={onNotify}
      />
    );
  }

  // 17: Customer Support & SLA (FEAT-020)
  if (portal === 'support-sla') {
    return (
      <SupportTicketingView
        tenant={tenant}
        tickets={supportTickets}
        onCreateTicket={onCreateTicket}
        onResolveTicket={onResolveTicket}
        onEscalateTicket={onEscalateTicket}
        onNotify={onNotify}
      />
    );
  }

  // 08: HR & Operations
  const hrTab = getTab(portal, 'hr');
  return (
    <div className="space-y-6">
      <KpiStrip
        items={[
          { label: 'Active Store Shifts', value: tenant.storesCount, sub: 'Synced across branches', tone: 'emerald' },
          { label: 'Staff Tasks Done', value: `${staffTasks.filter((t) => t.done).length}/${staffTasks.length}`, sub: 'Interactive task checklist', tone: 'emerald' },
          { label: 'In-Transit Manifests', value: 2, sub: 'Opt-in Logistics active', tone: 'amber' },
          { label: 'NDR / RTO Rate', value: '1.8%', sub: 'Within SLA threshold', tone: 'neutral' },
        ]}
      />
      <SubTabBar
        tabs={[
          { id: 'hr', label: 'Employee Records & Staff Tasks' },
          { id: 'logistics', label: 'Logistics & 3P Coordination' },
          { id: 'oms', label: 'Omnichannel OMS & Marketplaces (FEAT-014)' },
        ]}
        active={hrTab}
        onChange={(id) => setTab(portal, id)}
      />
      {hrTab === 'oms' ? (
        <div className="rounded border border-zinc-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-950">Omnichannel OMS, Ship-from-Store &amp; Marketplace Sync (FEAT-014)</h2>
          <p className="text-xs text-zinc-500">Unified DC + Store ATP inventory routing online orders across Shopify, Amazon, Flipkart, and Myntra.</p>
          <div className="overflow-x-auto rounded border border-zinc-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
                <tr><th className="px-3 py-2">Order ID</th><th className="px-3 py-2">Channel</th><th className="px-3 py-2">Fulfillment Route</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono-num">
                <tr><td className="px-3 py-2 font-semibold">OMS-8841</td><td className="px-3 py-2 font-sans">Myntra</td><td className="px-3 py-2 font-sans">Store A (Ship-from-Store)</td><td className="px-3 py-2 font-sans">Courier AWB</td><td className="px-3 py-2 text-emerald-700">Packed</td></tr>
                <tr><td className="px-3 py-2 font-semibold">OMS-8842</td><td className="px-3 py-2 font-sans">Shopify D2C</td><td className="px-3 py-2 font-sans">Store B (BOPIS)</td><td className="px-3 py-2 font-sans">In-Store Pickup</td><td className="px-3 py-2 text-amber-700">Ready for Pickup</td></tr>
                <tr><td className="px-3 py-2 font-semibold">OMS-8843</td><td className="px-3 py-2 font-sans">POS Endless Aisle</td><td className="px-3 py-2 font-sans">Central DC → Home</td><td className="px-3 py-2 font-sans">Out-of-Size Save</td><td className="px-3 py-2 text-emerald-700">Dispatched</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-zinc-900" />
            <h2 className="text-sm font-semibold text-zinc-950">HR &amp; Staff Tasks</h2>
          </div>
          <div className="mt-3 space-y-2">
            {staffTasks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStaffTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                className="flex min-h-[44px] w-full items-center justify-between rounded border border-zinc-200 px-3 py-2 text-left text-xs"
              >
                <span className={t.done ? 'text-zinc-500 line-through' : 'font-medium text-zinc-900'}>{t.title}</span>
                <CheckCircle2 className={`h-4 w-4 ${t.done ? 'text-emerald-600' : 'text-zinc-300'}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-zinc-900" />
            <h2 className="text-sm font-semibold text-zinc-950">Logistics &amp; Dispatch (Opt-In)</h2>
          </div>
          <p className="mt-2 text-sm text-zinc-600">
            Shipment tracking, pickup manifests, and third-party coordination for inter-store transfers.
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-amber-700">
            <AlertTriangle className="h-4 w-4" />
            <span>2 inter-store transfer manifests in transit</span>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
