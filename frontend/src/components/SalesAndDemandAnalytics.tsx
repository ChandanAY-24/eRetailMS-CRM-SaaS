import { useState } from 'react';
import { BarChart3, SlidersHorizontal, TrendingUp } from 'lucide-react';
import {
  ForecastComparisonChart,
  PaymentMixDonutChart,
  SalesTrendComposedChart,
  StockAgeingDonutChart,
} from './AnalyticsCharts';
import type { ForecastItem, NotificationItem, Tenant } from '../types/rms';

/* ---------- 1. Executive & Store Sales Analytics (BI / MIS) ---------- */
export function SalesAnalyticsDashboard({ tenant }: { tenant: Tenant }) {
  const [period, setPeriod] = useState<'7D' | '30D' | '90D'>('7D');
  const [selectedStore, setSelectedStore] = useState<string>('ALL');

  const multiplier = period === '7D' ? 1 : period === '30D' ? 4.2 : 12.4;
  const storeFactor = selectedStore === 'ALL' ? 1 : selectedStore === 'Store A' ? 0.44 : selectedStore === 'Store B' ? 0.32 : 0.24;

  const grossSales = Math.round(1482000 * multiplier * storeFactor);
  const discounts = Math.round(grossSales * 0.082);
  const returns = Math.round(grossSales * 0.034);
  const netSales = grossSales - discounts - returns;
  const cogs = Math.round(netSales * 0.61);
  const grossMarginPct = (((netSales - cogs) / Math.max(1, netSales)) * 100).toFixed(1);

  const dailyBars = [
    { day: 'Mon', sales: 142, target: 150 },
    { day: 'Tue', sales: 158, target: 150 },
    { day: 'Wed', sales: 169, target: 160 },
    { day: 'Thu', sales: 154, target: 160 },
    { day: 'Fri', sales: 212, target: 190 },
    { day: 'Sat', sales: 268, target: 240 },
    { day: 'Sun', sales: 245, target: 230 },
  ];

  const categories = [
    { name: 'Formal & Casual Shirts', units: Math.round(1420 * multiplier * storeFactor), netInr: Math.round(netSales * 0.36), margin: '41.2%', sellThrough: '78%' },
    { name: 'Denim & Chinos', units: Math.round(980 * multiplier * storeFactor), netInr: Math.round(netSales * 0.29), margin: '38.5%', sellThrough: '72%' },
    { name: 'Ethnic & Kurtas', units: Math.round(640 * multiplier * storeFactor), netInr: Math.round(netSales * 0.21), margin: '44.0%', sellThrough: '69%' },
    { name: 'Accessories & FMCG', units: Math.round(1120 * multiplier * storeFactor), netInr: Math.round(netSales * 0.14), margin: '31.4%', sellThrough: '84%' },
  ];

  const tenders = [
    { label: 'UPI', pct: 46, amount: Math.round(netSales * 0.46) },
    { label: 'Card', pct: 31, amount: Math.round(netSales * 0.31) },
    { label: 'Cash', pct: 18, amount: Math.round(netSales * 0.18) },
    { label: 'Credit Note / Loyalty', pct: 5, amount: Math.round(netSales * 0.05) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-zinc-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-zinc-900" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">Sales &amp; Standardized KPI Analytics ({tenant.name})</h2>
            <p className="text-xs text-zinc-500">Unified Gross/Net Sales, Margin, Sell-Through, Payment Split &amp; Category Performance.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by store"
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="h-10 rounded border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-900"
          >
            <option value="ALL">All Stores ({tenant.storesCount})</option>
            <option value="Store A">Store A (Flagship)</option>
            <option value="Store B">Store B (High St)</option>
            <option value="Store C">Store C (Mall)</option>
          </select>
          <div className="flex rounded border border-zinc-200 bg-zinc-50 p-0.5">
            {(['7D', '30D', '90D'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded px-3 py-1.5 font-mono-num text-xs font-medium ${
                  period === p ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Standardized KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded border border-zinc-200 bg-white p-3.5">
          <p className="text-[11px] text-zinc-500">Gross Sales</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-zinc-950">₹{(grossSales / 100000).toFixed(2)}L</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-3.5">
          <p className="text-[11px] text-zinc-500">Net Sales</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-emerald-700">₹{(netSales / 100000).toFixed(2)}L</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-3.5">
          <p className="text-[11px] text-zinc-500">Gross Margin %</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-zinc-950">{grossMarginPct}%</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-3.5">
          <p className="text-[11px] text-zinc-500">Avg Order Value</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-zinc-950">₹2,180</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-3.5">
          <p className="text-[11px] text-zinc-500">Units / Txn (UPT)</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-zinc-950">2.4</p>
        </div>
        <div className="rounded border border-zinc-200 bg-white p-3.5">
          <p className="text-[11px] text-zinc-500">GMROI / Turnover</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-emerald-700">3.1x / 5.4x</p>
        </div>
      </div>

      {/* Extended Standardized Retail KPIs (SecondGuide §5) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { k: 'Footfall (MTD)', v: Math.round(1840 * multiplier * storeFactor).toLocaleString('en-IN') },
          { k: 'Conversion Rate', v: '24.6%' },
          { k: 'Return Rate', v: '3.4%' },
          { k: 'Discount %', v: '8.2%' },
          { k: 'Stockout Rate', v: '2.1%' },
          { k: 'Customer Retention', v: '64.2%' },
        ].map((item) => (
          <div key={item.k} className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2.5">
            <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">{item.k}</p>
            <p className="mt-0.5 font-mono-num text-sm font-bold text-zinc-900">{item.v}</p>
          </div>
        ))}
      </div>

      {/* Recharts Sales vs Target + Payment Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded border border-zinc-200 bg-white p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-950">Sales vs. Target Trend (Recharts)</h3>
            <span className="font-mono-num text-[11px] text-emerald-700">+12.4% vs prior {period}</span>
          </div>
          <SalesTrendComposedChart
            data={dailyBars.map((b) => ({
              day: b.day,
              sales: Math.round(b.sales * storeFactor * (period === '7D' ? 1 : 1.08)),
              target: Math.round(b.target * storeFactor),
            }))}
          />
        </div>

        <div className="rounded border border-zinc-200 bg-white p-5 space-y-2">
          <h3 className="text-sm font-semibold text-zinc-950">Payment Method Mix</h3>
          <PaymentMixDonutChart data={tenders} />
          <div className="space-y-1.5 text-xs">
            {tenders.map((t) => (
              <div key={t.label} className="flex justify-between">
                <span className="font-medium text-zinc-800">{t.label}</span>
                <span className="font-mono-num text-zinc-600">{t.pct}% · ₹{(t.amount / 100000).toFixed(2)}L</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Performance Table */}
      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Units Sold</th>
              <th className="px-4 py-3 text-right">Net Sales</th>
              <th className="px-4 py-3 text-right">Gross Margin</th>
              <th className="px-4 py-3 text-right">Sell-Through %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 font-mono-num">
            {categories.map((c) => (
              <tr key={c.name}>
                <td className="px-4 py-3 font-sans font-semibold text-zinc-900">{c.name}</td>
                <td className="px-4 py-3 text-right">{c.units.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-right font-semibold">₹{c.netInr.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-right text-emerald-700">{c.margin}</td>
                <td className="px-4 py-3 text-right">{c.sellThrough}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- 2. Interactive Demand & Forecast Analysis Panel ---------- */
export function DemandForecastAnalysisPanel({
  tenant,
  forecasts,
  onNotify,
}: {
  tenant: Tenant;
  forecasts: ForecastItem[];
  onNotify: (title: string, message: string, channel: NotificationItem['channel'], severity: NotificationItem['severity']) => void;
}) {
  const [horizon, setHorizon] = useState<'W+1' | 'W+2' | 'W+4'>('W+1');
  const [upliftPct, setUpliftPct] = useState<number>(0);
  const [storeFilter, setStoreFilter] = useState<string>('ALL');

  const horizonMul = horizon === 'W+1' ? 1 : horizon === 'W+2' ? 1.95 : 3.8;
  const upliftMul = 1 + upliftPct / 100;

  const filtered = forecasts.filter(
    (f) => f.tenantId === tenant.id && (storeFilter === 'ALL' || f.store === storeFilter),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-zinc-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-zinc-900" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">Demand Scenario &amp; ABC/XYZ Inventory Health Simulator</h3>
            <p className="text-xs text-zinc-500">Adjust forecast horizon and festive/promo demand uplift to stress-test stockout gaps.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter forecast by store"
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="h-10 rounded border border-zinc-300 bg-white px-2.5 text-xs"
          >
            <option value="ALL">All Stores</option>
            {Array.from(new Set(forecasts.filter((f) => f.tenantId === tenant.id).map((f) => f.store))).map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <div className="flex rounded border border-zinc-200 bg-zinc-50 p-0.5">
            {(['W+1', 'W+2', 'W+4'] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded px-2.5 py-1 font-mono-num text-xs font-medium ${
                  horizon === h ? 'bg-zinc-900 text-white' : 'text-zinc-700'
                }`}
              >
                {h}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-600">Uplift:</span>
            <input
              type="range"
              min={-20}
              max={40}
              step={5}
              value={upliftPct}
              onChange={(e) => setUpliftPct(Number(e.target.value))}
              aria-label="Demand uplift percentage"
            />
            <span className="w-10 font-mono-num font-semibold text-zinc-900">
              {upliftPct >= 0 ? `+${upliftPct}%` : `${upliftPct}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Simulated Demand Bars + Replenishment Trigger */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded border border-zinc-200 bg-white p-4 lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
              Simulated Demand ({horizon}, {upliftPct >= 0 ? `+${upliftPct}%` : `${upliftPct}%`} uplift)
            </h4>
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Replenishment Plan Staged',
                  `Staged ${horizon} demand replenishment for ${filtered.length} SKUs (${upliftPct}% uplift).`,
                  'In-App',
                  'info',
                )
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Stage Replenishment Plan</span>
            </button>
          </div>
          <ForecastComparisonChart
            data={filtered.map((f) => ({
              sku: f.sku,
              forecast: Math.round(f.salesForecast * horizonMul * upliftMul),
              demand: Math.round(f.trueDemand * horizonMul * upliftMul),
              stock: f.day30Stock,
            }))}
          />
        </div>

        {/* ABC / XYZ & Stock Ageing Health Donut */}
        <div className="rounded border border-zinc-200 bg-white p-4 space-y-2 text-xs">
          <h4 className="font-semibold uppercase tracking-wider text-zinc-600">Inventory Health &amp; ABC/XYZ</h4>
          <StockAgeingDonutChart />
          <div className="space-y-1.5">
            <div className="flex justify-between rounded bg-emerald-50 px-2.5 py-1.5 text-emerald-900">
              <span>Healthy Stock (Fast A)</span>
              <span className="font-mono-num font-bold">72%</span>
            </div>
            <div className="flex justify-between rounded bg-amber-50 px-2.5 py-1.5 text-amber-900">
              <span>Low Cover (&lt;7 Days)</span>
              <span className="font-mono-num font-bold">18%</span>
            </div>
            <div className="flex justify-between rounded bg-red-50 px-2.5 py-1.5 text-red-900">
              <span>Dead Stock (&gt;90d)</span>
              <span className="font-mono-num font-bold">10%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
