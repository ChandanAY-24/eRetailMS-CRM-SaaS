import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const TOOLTIP_STYLE = {
  backgroundColor: '#0D0D0D',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '8px',
  color: '#FFFFFF',
  fontSize: '11px',
  fontFamily: 'JetBrains Mono, monospace',
};

export function HeroWeeklyAreaChart({
  data,
}: {
  data: { day: string; sales: number; target: number }[];
}) {
  return (
    <div className="h-28 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="heroOrangeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EA5F20" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#EA5F20" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#515053' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9, fill: '#71717a' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Area
            type="monotone"
            dataKey="sales"
            name="Sales (₹k)"
            stroke="#EA5F20"
            strokeWidth={2}
            fill="url(#heroOrangeFill)"
          />
          <Line type="monotone" dataKey="target" name="Target (₹k)" stroke="#0D0D0D" strokeDasharray="3 3" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SalesTrendComposedChart({
  data,
}: {
  data: { day: string; sales: number; target: number }[];
}) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="sales" name="Net Sales (₹k)" fill="var(--ws-accent, #EA5F20)" radius={[4, 4, 0, 0]} />
          <Line type="monotone" dataKey="target" name="Target (₹k)" stroke="#0D0D0D" strokeWidth={2} dot={{ r: 3 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PaymentMixDonutChart({
  data,
}: {
  data: { label: string; pct: number; amount: number }[];
}) {
  const colors = ['var(--ws-accent, #EA5F20)', '#18181B', '#059669', '#D97706'];
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="pct" nameKey="label" innerRadius={42} outerRadius={66} paddingAngle={3}>
            {data.map((entry, idx) => (
              <Cell key={entry.label} fill={colors[idx % colors.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ForecastComparisonChart({
  data,
}: {
  data: { sku: string; forecast: number; demand: number; stock: number }[];
}) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
          <XAxis dataKey="sku" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="forecast" name="ML Forecast" fill="#71717a" radius={[4, 4, 0, 0]} />
          <Bar dataKey="demand" name="True Demand" fill="var(--ws-accent, #EA5F20)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="stock" name="Day-30 Stock" fill="#059669" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StockAgeingDonutChart() {
  const data = [
    { name: 'Healthy (Fast A)', value: 72, color: '#059669' },
    { name: 'Low Cover (<7d)', value: 18, color: '#D97706' },
    { name: 'Dead Stock (>90d)', value: 10, color: '#DC2626' },
  ];
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={36} outerRadius={58} paddingAngle={3}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FinanceCashFlowChart() {
  const data = [
    { month: 'Jul', inflow: 14.2, payout: 9.1 },
    { month: 'Aug', inflow: 15.8, payout: 10.4 },
    { month: 'Sep', inflow: 16.4, payout: 9.8 },
    { month: 'Oct', inflow: 18.9, payout: 11.5 },
    { month: 'Nov', inflow: 21.2, payout: 12.1 },
    { month: 'Dec', inflow: 19.4, payout: 11.2 },
  ];
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Area type="monotone" dataKey="inflow" name="Operating Inflow (₹L)" stroke="#059669" fill="#059669" fillOpacity={0.18} />
          <Area type="monotone" dataKey="payout" name="Vendor Payouts (₹L)" stroke="var(--ws-accent, #EA5F20)" fill="var(--ws-accent, #EA5F20)" fillOpacity={0.18} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StaffTargetBarChart({
  data,
}: {
  data: { name: string; targetK: number; achievedK: number }[];
}) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="targetK" name="Target (₹k)" fill="#a1a1aa" radius={[4, 4, 0, 0]} />
          <Bar dataKey="achievedK" name="Achieved (₹k)" fill="var(--ws-accent, #EA5F20)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HourlyPosChart() {
  const data = [
    { hr: '10a', bills: 14 },
    { hr: '12p', bills: 28 },
    { hr: '2p', bills: 24 },
    { hr: '4p', bills: 31 },
    { hr: '6p', bills: 42 },
    { hr: '8p', bills: 38 },
  ];
  return (
    <div className="h-36 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <XAxis dataKey="hr" tick={{ fontSize: 10, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="bills" name="POS Bills / Hr" fill="var(--ws-accent, #EA5F20)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CrmRfmChart() {
  const data = [
    { segment: 'Champions', count: 1420 },
    { segment: 'Loyal', count: 980 },
    { segment: 'New', count: 612 },
    { segment: 'At-Risk', count: 318 },
  ];
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
          <XAxis dataKey="segment" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="count" name="Customers" fill="var(--ws-accent, #EA5F20)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
