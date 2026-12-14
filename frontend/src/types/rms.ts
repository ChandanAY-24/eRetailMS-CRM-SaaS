export type PortalId =
  | 'super-admin'
  | 'head-office'
  | 'inventory'
  | 'm-buyer'
  | 'finance'
  | 'store-admin'
  | 'store-inventory'
  | 'pos'
  | 'vendor'
  | 'hr-logistics'
  | 'staff-management'
  | 'sop-compliance'
  | 'support-sla'
  | 'design-pattern'
  | 'production-jobwork'
  | 'marketing'
  | 'customer-crm';

export interface PricingPlan {
  id: string;
  side: 'Vendor' | 'Retailer';
  name: string;
  priceInr: string;
  cadence: string;
  popular?: boolean;
  highlights: string[];
}

export interface RetailCapability {
  code: string;
  title: string;
  description: string;
  portalId: PortalId;
  optIn?: boolean;
  glimpse: string;
  screens: string[];
  howItConnects: string;
}

export type AssistantId =
  | 'AGENT-001'
  | 'AGENT-002'
  | 'AGENT-003'
  | 'AGENT-004'
  | 'AGENT-005'
  | 'AGENT-006';

export type HitlStatus = 'PENDING_HITL' | 'APPROVED' | 'OVERRIDDEN' | 'HELD';

export interface Tenant {
  id: string;
  name: string;
  tier: 'Enterprise' | 'Growth';
  storesCount: number;
  activeSkus: number;
}

export interface ForecastItem {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  store: string;
  week: string;
  salesForecast: number;
  trueDemand: number;
  stockOutGap: number;
  day30Stock: number;
  stockOutRisk: 'Low' | 'Medium' | 'High';
  confidence: number;
}

export interface PoRecommendation {
  id: string;
  tenantId: string;
  sku: string;
  vendor: string;
  netRequirement: number;
  moqRoundedQty: number;
  unitCost: number;
  totalValue: number;
  route: 'Central PO' | 'Store Transfer';
  confidence: number;
  status: HitlStatus;
}

export interface FabricOrderRec {
  id: string;
  tenantId: string;
  style: string;
  fabric: string;
  baseQtyM: number;
  predictedWastePct: number;
  wasteBufferM: number;
  orderQtyM: number;
  confidence: number;
  status: HitlStatus;
}

export interface VendorScore {
  id: string;
  tenantId: string;
  vendor: string;
  onTimePct: number;
  rejectPct: number;
  fillRatePct: number;
  priceVariancePct: number;
  score: number;
  rank: number;
  tier: 'Gold' | 'Silver' | 'Bronze';
}

export interface ThreeWayMatchAnomaly {
  id: string;
  tenantId: string;
  poNo: string;
  invoiceNo: string;
  vendor: string;
  qtyVariancePoGrn: string;
  priceVariancePct: string;
  anomalyScore: number;
  reason: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  status: HitlStatus;
}

export interface BasketRule {
  itemA: string;
  itemB: string;
  supportPct: number;
  confidencePct: number;
  lift: number;
  strength: 'High' | 'Medium';
}

export interface PosRecommendation {
  rank: number;
  sku: string;
  product: string;
  category: string;
  price: number;
  score: number;
  reason: string;
}

export interface HitlAuditEntry {
  id: string;
  timestamp: string;
  tenantId: string;
  portal: string;
  action: string;
  decision: HitlStatus;
  actor: string;
}

export interface AssistantConfig {
  id: AssistantId;
  name: string;
  department: string;
  defaultPortal: PortalId;
  sampleQuery: string;
  sources: string[];
  mockResponse: string;
  hitlActionLabel?: string;
}

export interface SopTaskItem {
  id: string;
  label: string;
  done: boolean;
  requiresPhoto: boolean;
  photoAttached?: boolean;
}

export interface SopChecklist {
  id: string;
  tenantId: string;
  store: string;
  category: 'Store Opening' | 'Store Closing' | 'Cash Handling' | 'Hygiene & Safety' | 'Expiry Audit';
  assignee: string;
  dueTime: string;
  status: 'PENDING' | 'SUBMITTED' | 'VERIFIED' | 'ESCALATED';
  items: SopTaskItem[];
}

export type VerticalMode = 'Garments' | 'FMCG' | 'Cosmetics' | 'Electronics';

export interface VerticalBatchItem {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  vertical: VerticalMode;
  policy: 'FIFO' | 'FEFO' | 'SERIAL';
  batchOrSerial: string;
  mfgDate: string;
  expiryDate?: string;
  qtyAvailable: number;
  status: 'AVAILABLE' | 'NEAR_EXPIRY' | 'QUARANTINED';
  gs1Code: string;
}

export interface SupportTicket {
  id: string;
  tenantId: string;
  customerName: string;
  invoiceNo: string;
  category: 'Billing' | 'Product Defect' | 'Delivery' | 'Return / Refund';
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  slaMinutesLeft: number;
  assignee: string;
  status: 'OPEN' | 'ESCALATED' | 'RESOLVED';
  subject: string;
  csat?: number;
}

export interface NotificationItem {
  id: string;
  tenantId: string;
  channel: 'In-App' | 'WhatsApp' | 'Email' | 'SMS' | 'Push';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  dpdpSuppressed?: boolean;
}

export interface SalesOrderItem {
  id: string;
  tenantId: string;
  quoteNo: string;
  orderNo?: string;
  customer: string;
  salesperson: string;
  amount: number;
  fulfilledPct: number;
  creditLimitOk: boolean;
  commissionInr: number;
  status: 'QUOTATION' | 'CONFIRMED' | 'PARTIAL' | 'FULFILLED';
}

export interface CashierShift {
  id: string;
  tenantId: string;
  registerId: string;
  cashier: string;
  openedAt: string;
  openingFloat: number;
  cashSales: number;
  upiSales: number;
  cardSales: number;
  cashDrops: number;
  expectedCash: number;
  countedCash: number | null;
  status: 'OPEN' | 'CLOSED_PENDING_SIGN' | 'VERIFIED';
}

export interface StaffMember {
  id: string;
  tenantId: string;
  empCode: string;
  name: string;
  role: string;
  department: 'Store Ops' | 'POS & Billing' | 'Inventory' | 'Finance' | 'HR';
  store: string;
  shift: 'Morning (09:30–18:30)' | 'Evening (13:00–22:00)' | 'Week Off';
  checkedIn: boolean;
  overtimeHours: number;
  monthlyTargetInr: number;
  achievedSalesInr: number;
  commissionInr: number;
  trainingStatus: 'Certified' | 'In Progress' | 'Overdue';
  accessStatus: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
}

export interface LeaveRequest {
  id: string;
  tenantId: string;
  staffId: string;
  staffName: string;
  store: string;
  leaveType: 'Casual' | 'Sick' | 'Earned';
  dates: string;
  days: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}
