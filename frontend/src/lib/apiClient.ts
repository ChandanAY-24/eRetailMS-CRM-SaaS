import type {
  HitlAuditEntry,
  HitlStatus,
  LeaveRequest,
  PoRecommendation,
  SopChecklist,
  StaffMember,
  SupportTicket,
} from '../types/rms';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export interface BootstrapPayload {
  poRecs: PoRecommendation[];
  staffMembers: StaffMember[];
  leaveRequests: LeaveRequest[];
  supportTickets: SupportTicket[];
  sopChecklists: SopChecklist[];
  auditLog: HitlAuditEntry[];
}

export async function checkApiHealth(): Promise<{ ok: boolean; mongodb: string } | null> {
  return apiFetch<{ ok: boolean; mongodb: string }>('/health');
}

export async function seedAndBootstrapTenant(tenantId: string): Promise<BootstrapPayload | null> {
  const health = await checkApiHealth();
  if (!health?.ok) return null;
  await apiFetch('/seed', { method: 'POST' });
  return apiFetch<BootstrapPayload>(`/tenants/${encodeURIComponent(tenantId)}/bootstrap`);
}

export async function persistPoDecision(tenantId: string, id: string, status: HitlStatus): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/po-recommendations/${encodeURIComponent(id)}/decision`, {
    method: 'PATCH',
    body: JSON.stringify({ status, actor: 'Developer (HITL)' }),
  });
}

export async function persistNewStaff(tenantId: string, member: StaffMember): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/staff`, {
    method: 'POST',
    body: JSON.stringify(member),
  });
}

export async function persistStaffPatch(tenantId: string, id: string, patch: Partial<StaffMember>): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/staff/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function persistLeaveDecision(
  tenantId: string,
  id: string,
  status: 'APPROVED' | 'REJECTED',
): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/leaves/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function persistNewTicket(tenantId: string, ticket: SupportTicket): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/tickets`, {
    method: 'POST',
    body: JSON.stringify(ticket),
  });
}

export async function persistTicketPatch(
  tenantId: string,
  id: string,
  patch: Partial<SupportTicket>,
): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/tickets/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function persistSopPatch(
  tenantId: string,
  id: string,
  patch: Partial<SopChecklist>,
): Promise<void> {
  await apiFetch(`/tenants/${encodeURIComponent(tenantId)}/sop-checklists/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}
