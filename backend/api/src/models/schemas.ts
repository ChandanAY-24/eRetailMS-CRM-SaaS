import mongoose, { Schema } from 'mongoose';

const poRecommendationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    tenantId: { type: String, required: true, index: true },
    sku: { type: String, required: true },
    vendor: { type: String, required: true },
    netRequirement: { type: Number, required: true },
    moqRoundedQty: { type: Number, required: true },
    unitCost: { type: Number, required: true },
    totalValue: { type: Number, required: true },
    route: { type: String, enum: ['Central PO', 'Store Transfer'], required: true },
    confidence: { type: Number, required: true },
    status: { type: String, enum: ['PENDING_HITL', 'APPROVED', 'OVERRIDDEN', 'HELD'], default: 'PENDING_HITL' },
  },
  { timestamps: true },
);

const staffMemberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    tenantId: { type: String, required: true, index: true },
    empCode: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
    department: { type: String, required: true },
    store: { type: String, required: true },
    shift: { type: String, required: true },
    checkedIn: { type: Boolean, default: false },
    overtimeHours: { type: Number, default: 0 },
    monthlyTargetInr: { type: Number, default: 200000 },
    achievedSalesInr: { type: Number, default: 0 },
    commissionInr: { type: Number, default: 0 },
    trainingStatus: { type: String, default: 'In Progress' },
    accessStatus: { type: String, enum: ['ACTIVE', 'SUSPENDED', 'REVOKED'], default: 'ACTIVE' },
  },
  { timestamps: true },
);

const leaveRequestSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    tenantId: { type: String, required: true, index: true },
    staffId: { type: String, required: true },
    staffName: { type: String, required: true },
    store: { type: String, required: true },
    leaveType: { type: String, enum: ['Casual', 'Sick', 'Earned'], required: true },
    dates: { type: String, required: true },
    days: { type: Number, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  },
  { timestamps: true },
);

const supportTicketSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    tenantId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    invoiceNo: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ['P1', 'P2', 'P3', 'P4'], required: true },
    slaMinutesLeft: { type: Number, default: 60 },
    assignee: { type: String, default: 'Support Queue' },
    status: { type: String, enum: ['OPEN', 'ESCALATED', 'RESOLVED'], default: 'OPEN' },
    subject: { type: String, required: true },
    csat: { type: Number },
  },
  { timestamps: true },
);

const sopChecklistSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    tenantId: { type: String, required: true, index: true },
    store: { type: String, required: true },
    category: { type: String, required: true },
    assignee: { type: String, required: true },
    dueTime: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'SUBMITTED', 'VERIFIED', 'ESCALATED'], default: 'PENDING' },
    items: [
      {
        id: String,
        label: String,
        done: Boolean,
        requiresPhoto: Boolean,
        photoAttached: Boolean,
      },
    ],
  },
  { timestamps: true },
);

const auditLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    timestamp: { type: String, required: true },
    tenantId: { type: String, required: true, index: true },
    portal: { type: String, required: true },
    action: { type: String, required: true },
    decision: { type: String, enum: ['PENDING_HITL', 'APPROVED', 'OVERRIDDEN', 'HELD'], required: true },
    actor: { type: String, required: true },
  },
  { timestamps: true },
);

export const PoRecommendationModel = mongoose.model('PoRecommendation', poRecommendationSchema);
export const StaffMemberModel = mongoose.model('StaffMember', staffMemberSchema);
export const LeaveRequestModel = mongoose.model('LeaveRequest', leaveRequestSchema);
export const SupportTicketModel = mongoose.model('SupportTicket', supportTicketSchema);
export const SopChecklistModel = mongoose.model('SopChecklist', sopChecklistSchema);
export const AuditLogModel = mongoose.model('AuditLog', auditLogSchema);
