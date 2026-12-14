import { Router } from 'express';
import { z } from 'zod';
import { getDbStatus } from '../config/db.js';
import {
  AuditLogModel,
  LeaveRequestModel,
  PoRecommendationModel,
  SopChecklistModel,
  StaffMemberModel,
  SupportTicketModel,
} from '../models/schemas.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'eretailms-saas-api',
    mongodb: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Idempotent seed for demo tenants
apiRouter.post('/seed', async (_req, res, next) => {
  try {
    const poCount = await PoRecommendationModel.countDocuments();
    if (poCount === 0) {
      await PoRecommendationModel.insertMany([
        { id: 'po-1', tenantId: 'tnt-acme', sku: 'SKU-101', vendor: 'Apex Textiles', netRequirement: 380, moqRoundedQty: 400, unitCost: 250, totalValue: 100000, route: 'Central PO', confidence: 94, status: 'PENDING_HITL' },
        { id: 'po-2', tenantId: 'tnt-acme', sku: 'SKU-205', vendor: 'LoomCraft Ltd', netRequirement: 156, moqRoundedQty: 200, unitCost: 180, totalValue: 36000, route: 'Store Transfer', confidence: 92, status: 'PENDING_HITL' },
        { id: 'po-3', tenantId: 'tnt-acme', sku: 'SKU-308', vendor: 'Vastra Mills', netRequirement: 720, moqRoundedQty: 750, unitCost: 90, totalValue: 67500, route: 'Central PO', confidence: 95, status: 'APPROVED' },
        { id: 'po-4', tenantId: 'tnt-urban', sku: 'URB-412', vendor: 'Metro Knitwear', netRequirement: 490, moqRoundedQty: 500, unitCost: 210, totalValue: 105000, route: 'Central PO', confidence: 93, status: 'PENDING_HITL' },
        { id: 'po-5', tenantId: 'tnt-metro', sku: 'MTR-119', vendor: 'Apex Textiles', netRequirement: 110, moqRoundedQty: 120, unitCost: 420, totalValue: 50400, route: 'Central PO', confidence: 90, status: 'PENDING_HITL' },
      ]);
    }

    const staffCount = await StaffMemberModel.countDocuments();
    if (staffCount === 0) {
      await StaffMemberModel.insertMany([
        { id: 'emp-1', tenantId: 'tnt-acme', empCode: 'EMP-101', name: 'Rahul Dey', role: 'Store Manager', department: 'Store Ops', store: 'Store A — Flagship', shift: 'Morning (09:30–18:30)', checkedIn: true, overtimeHours: 2.5, monthlyTargetInr: 450000, achievedSalesInr: 392000, commissionInr: 11760, trainingStatus: 'Certified', accessStatus: 'ACTIVE' },
        { id: 'emp-2', tenantId: 'tnt-acme', empCode: 'EMP-102', name: 'Aarti Singh', role: 'Senior Cashier', department: 'POS & Billing', store: 'Store A — Flagship', shift: 'Morning (09:30–18:30)', checkedIn: true, overtimeHours: 1.0, monthlyTargetInr: 220000, achievedSalesInr: 204000, commissionInr: 4080, trainingStatus: 'Certified', accessStatus: 'ACTIVE' },
        { id: 'emp-3', tenantId: 'tnt-acme', empCode: 'EMP-103', name: 'Neha Kapoor', role: 'Floor Lead', department: 'Inventory', store: 'Store B — Express', shift: 'Evening (13:00–22:00)', checkedIn: false, overtimeHours: 0, monthlyTargetInr: 180000, achievedSalesInr: 128000, commissionInr: 2560, trainingStatus: 'In Progress', accessStatus: 'ACTIVE' },
        { id: 'emp-4', tenantId: 'tnt-urban', empCode: 'EMP-201', name: 'Alex Rivera', role: 'Store Manager', department: 'Store Ops', store: 'Flagship NY', shift: 'Morning (09:30–18:30)', checkedIn: true, overtimeHours: 3.0, monthlyTargetInr: 520000, achievedSalesInr: 485000, commissionInr: 14550, trainingStatus: 'Certified', accessStatus: 'ACTIVE' },
        { id: 'emp-5', tenantId: 'tnt-metro', empCode: 'EMP-301', name: 'Karan Verma', role: 'Sales Executive', department: 'POS & Billing', store: 'Metro Central', shift: 'Morning (09:30–18:30)', checkedIn: true, overtimeHours: 0.5, monthlyTargetInr: 160000, achievedSalesInr: 142000, commissionInr: 2840, trainingStatus: 'Certified', accessStatus: 'ACTIVE' },
      ]);
    }

    const leaveCount = await LeaveRequestModel.countDocuments();
    if (leaveCount === 0) {
      await LeaveRequestModel.insertMany([
        { id: 'lv-1', tenantId: 'tnt-acme', staffId: 'emp-3', staffName: 'Neha Kapoor', store: 'Store B — Express', leaveType: 'Casual', dates: '2026-12-18 → 2026-12-19', days: 2, reason: 'Family function', status: 'PENDING' },
        { id: 'lv-2', tenantId: 'tnt-acme', staffId: 'emp-2', staffName: 'Aarti Singh', store: 'Store A — Flagship', leaveType: 'Sick', dates: '2026-12-10', days: 1, reason: 'Medical checkup', status: 'APPROVED' },
      ]);
    }

    const ticketCount = await SupportTicketModel.countDocuments();
    if (ticketCount === 0) {
      await SupportTicketModel.insertMany([
        { id: 'TKT-4091', tenantId: 'tnt-acme', customerName: 'Anita Sharma', invoiceNo: 'INV-POS-9921', category: 'Return / Refund', priority: 'P1', slaMinutesLeft: 25, assignee: 'Priya Nair', status: 'OPEN', subject: 'Size exchange requested on Denim Jeans — Store A pickup' },
        { id: 'TKT-4092', tenantId: 'tnt-acme', customerName: 'Vikram Mehta', invoiceNo: 'INV-POS-9884', category: 'Billing', priority: 'P2', slaMinutesLeft: 110, assignee: 'Rohan Das', status: 'OPEN', subject: 'GSTIN missing on B2B tax invoice copy' },
        { id: 'TKT-4093', tenantId: 'tnt-acme', customerName: 'Meera Iyer', invoiceNo: 'OMS-8841', category: 'Delivery', priority: 'P3', slaMinutesLeft: 0, assignee: 'Support Queue', status: 'RESOLVED', subject: 'Courier AWB tracking link delivered via WhatsApp', csat: 5 },
      ]);
    }

    const sopCount = await SopChecklistModel.countDocuments();
    if (sopCount === 0) {
      await SopChecklistModel.insertMany([
        {
          id: 'sop-1',
          tenantId: 'tnt-acme',
          store: 'Store A — Flagship',
          category: 'Store Opening',
          assignee: 'Rahul Dey (Store Mgr)',
          dueTime: '09:30 AM',
          status: 'SUBMITTED',
          items: [
            { id: 's1-1', label: 'Verify POS terminals, barcode scanner & UPI QR', done: true, requiresPhoto: false },
            { id: 's1-2', label: 'Record opening cash float (₹5,000) in Register #1', done: true, requiresPhoto: true, photoAttached: true },
            { id: 's1-3', label: 'Inspect front display racks & mannequin pricing tags', done: true, requiresPhoto: true, photoAttached: true },
          ],
        },
        {
          id: 'sop-2',
          tenantId: 'tnt-acme',
          store: 'Store B — Express',
          category: 'Expiry Audit',
          assignee: 'Neha Kapoor (Floor Lead)',
          dueTime: '11:00 AM',
          status: 'PENDING',
          items: [
            { id: 's2-1', label: 'Scan FMCG / Cosmetics shelves for <30-day expiry batches', done: true, requiresPhoto: false },
            { id: 's2-2', label: 'Move near-expiry SKUs to FEFO clearance bay', done: false, requiresPhoto: true, photoAttached: false },
          ],
        },
      ]);
    }

    res.json({ ok: true, seeded: true });
  } catch (err) {
    next(err);
  }
});

// Tenant-isolated bootstrap (NFR-001)
apiRouter.get('/tenants/:tenantId/bootstrap', async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const [poRecs, staffMembers, leaveRequests, supportTickets, sopChecklists, auditLog] = await Promise.all([
      PoRecommendationModel.find({ tenantId }).lean(),
      StaffMemberModel.find({ tenantId }).lean(),
      LeaveRequestModel.find({ tenantId }).lean(),
      SupportTicketModel.find({ tenantId }).lean(),
      SopChecklistModel.find({ tenantId }).lean(),
      AuditLogModel.find({ tenantId }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);
    res.json({ poRecs, staffMembers, leaveRequests, supportTickets, sopChecklists, auditLog });
  } catch (err) {
    next(err);
  }
});

const hitlDecisionSchema = z.object({
  status: z.enum(['PENDING_HITL', 'APPROVED', 'OVERRIDDEN', 'HELD']),
  actor: z.string().default('Developer (HITL)'),
});

apiRouter.patch('/tenants/:tenantId/po-recommendations/:id/decision', async (req, res, next) => {
  try {
    const { tenantId, id } = req.params;
    const parsed = hitlDecisionSchema.parse(req.body);
    const updated = await PoRecommendationModel.findOneAndUpdate(
      { id, tenantId },
      { status: parsed.status },
      { new: true },
    ).lean();
    if (!updated) return res.status(404).json({ error: 'PO recommendation not found' });

    const audit = await AuditLogModel.create({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      tenantId,
      portal: 'M-Buyer',
      action: `PO ${updated.sku} (${updated.moqRoundedQty} pcs)`,
      decision: parsed.status,
      actor: parsed.actor,
    });
    res.json({ updated, audit });
  } catch (err) {
    next(err);
  }
});

const createStaffSchema = z.object({
  id: z.string(),
  empCode: z.string(),
  name: z.string().min(1),
  role: z.string().min(1),
  department: z.string(),
  store: z.string(),
  shift: z.string(),
  monthlyTargetInr: z.number().nonnegative().default(200000),
});

apiRouter.post('/tenants/:tenantId/staff', async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const data = createStaffSchema.parse(req.body);
    const created = await StaffMemberModel.create({ ...data, tenantId });
    await AuditLogModel.create({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      tenantId,
      portal: 'Staff & HRMS',
      action: `Onboarded ${data.name} (${data.empCode})`,
      decision: 'APPROVED',
      actor: 'HR Manager',
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.patch('/tenants/:tenantId/staff/:id', async (req, res, next) => {
  try {
    const { tenantId, id } = req.params;
    const updated = await StaffMemberModel.findOneAndUpdate({ id, tenantId }, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Staff member not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

apiRouter.patch('/tenants/:tenantId/leaves/:id', async (req, res, next) => {
  try {
    const { tenantId, id } = req.params;
    const { status } = z.object({ status: z.enum(['APPROVED', 'REJECTED']) }).parse(req.body);
    const updated = await LeaveRequestModel.findOneAndUpdate({ id, tenantId }, { status }, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Leave request not found' });
    await AuditLogModel.create({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      tenantId,
      portal: 'Staff & HRMS',
      action: `Leave ${updated.staffName} (${updated.dates}) -> ${status}`,
      decision: status === 'APPROVED' ? 'APPROVED' : 'HELD',
      actor: 'HR Manager',
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/tenants/:tenantId/tickets', async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const created = await SupportTicketModel.create({ ...req.body, tenantId });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.patch('/tenants/:tenantId/tickets/:id', async (req, res, next) => {
  try {
    const { tenantId, id } = req.params;
    const updated = await SupportTicketModel.findOneAndUpdate({ id, tenantId }, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Ticket not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

apiRouter.patch('/tenants/:tenantId/sop-checklists/:id', async (req, res, next) => {
  try {
    const { tenantId, id } = req.params;
    const updated = await SopChecklistModel.findOneAndUpdate({ id, tenantId }, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'SOP checklist not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
