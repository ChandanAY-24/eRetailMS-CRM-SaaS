import {
  BadgePercent,
  BarChart3,
  Building2,
  ClipboardCheck,
  CreditCard,
  Factory,
  Headphones,
  Landmark,
  Package,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  UserCheck,
  Users,
  Warehouse,
} from 'lucide-react';
import type { PortalId } from '../types/rms';

export interface RoleAvatarProfile {
  personaName: string;
  roleTitle: string;
  initials: string;
  bgClass: string;
  textClass: string;
  ringClass: string;
  Icon: typeof ShieldCheck;
}

export const ROLE_AVATAR_MAP: Record<PortalId, RoleAvatarProfile> = {
  'super-admin': {
    personaName: 'Vikramaditya Sen',
    roleTitle: 'Super Admin',
    initials: 'VS',
    bgClass: 'bg-zinc-900',
    textClass: 'text-white',
    ringClass: 'ring-zinc-300',
    Icon: ShieldCheck,
  },
  'head-office': {
    personaName: 'Ananya Chatterjee',
    roleTitle: 'Head Office / CEO',
    initials: 'AC',
    bgClass: 'bg-slate-800',
    textClass: 'text-white',
    ringClass: 'ring-slate-300',
    Icon: BarChart3,
  },
  inventory: {
    personaName: 'Priya Sen',
    roleTitle: 'Inventory Manager',
    initials: 'PS',
    bgClass: 'bg-blue-700',
    textClass: 'text-white',
    ringClass: 'ring-blue-200',
    Icon: Warehouse,
  },
  'm-buyer': {
    personaName: 'Rohan Malhotra',
    roleTitle: 'Merchandising Buyer',
    initials: 'RM',
    bgClass: 'bg-indigo-700',
    textClass: 'text-white',
    ringClass: 'ring-indigo-200',
    Icon: ShoppingBag,
  },
  finance: {
    personaName: 'Amit Roy',
    roleTitle: 'Finance Controller',
    initials: 'AR',
    bgClass: 'bg-emerald-700',
    textClass: 'text-white',
    ringClass: 'ring-emerald-200',
    Icon: Landmark,
  },
  'store-admin': {
    personaName: 'Rahul Dey',
    roleTitle: 'Store Manager',
    initials: 'RD',
    bgClass: 'bg-amber-700',
    textClass: 'text-white',
    ringClass: 'ring-amber-200',
    Icon: Store,
  },
  'store-inventory': {
    personaName: 'Neha Kapoor',
    roleTitle: 'Store Stock Lead',
    initials: 'NK',
    bgClass: 'bg-sky-700',
    textClass: 'text-white',
    ringClass: 'ring-sky-200',
    Icon: Package,
  },
  pos: {
    personaName: 'Aarti Singh',
    roleTitle: 'Senior Cashier',
    initials: 'AS',
    bgClass: 'bg-orange-600',
    textClass: 'text-white',
    ringClass: 'ring-orange-200',
    Icon: CreditCard,
  },
  vendor: {
    personaName: 'Apex Textiles Rep',
    roleTitle: 'Vendor Partner',
    initials: 'AT',
    bgClass: 'bg-purple-700',
    textClass: 'text-white',
    ringClass: 'ring-purple-200',
    Icon: Building2,
  },
  'hr-logistics': {
    personaName: 'Siddharth Bose',
    roleTitle: 'HR & Logistics Lead',
    initials: 'SB',
    bgClass: 'bg-teal-700',
    textClass: 'text-white',
    ringClass: 'ring-teal-200',
    Icon: Truck,
  },
  'staff-management': {
    personaName: 'Kavita Nair',
    roleTitle: 'HRMS Manager',
    initials: 'KN',
    bgClass: 'bg-cyan-700',
    textClass: 'text-white',
    ringClass: 'ring-cyan-200',
    Icon: UserCheck,
  },
  'sop-compliance': {
    personaName: 'Meera Joshi',
    roleTitle: 'SOP Auditor',
    initials: 'MJ',
    bgClass: 'bg-emerald-800',
    textClass: 'text-white',
    ringClass: 'ring-emerald-200',
    Icon: ClipboardCheck,
  },
  'support-sla': {
    personaName: 'Priya Nair',
    roleTitle: 'Support Lead',
    initials: 'PN',
    bgClass: 'bg-rose-700',
    textClass: 'text-white',
    ringClass: 'ring-rose-200',
    Icon: Headphones,
  },
  'design-pattern': {
    personaName: 'Tara Menon',
    roleTitle: 'Pattern Designer',
    initials: 'TM',
    bgClass: 'bg-fuchsia-700',
    textClass: 'text-white',
    ringClass: 'ring-fuchsia-200',
    Icon: Palette,
  },
  'production-jobwork': {
    personaName: 'Harish Patel',
    roleTitle: 'Production Lead',
    initials: 'HP',
    bgClass: 'bg-stone-700',
    textClass: 'text-white',
    ringClass: 'ring-stone-300',
    Icon: Factory,
  },
  marketing: {
    personaName: 'Riya Gupta',
    roleTitle: 'Marketing Manager',
    initials: 'RG',
    bgClass: 'bg-pink-700',
    textClass: 'text-white',
    ringClass: 'ring-pink-200',
    Icon: BadgePercent,
  },
  'customer-crm': {
    personaName: 'Devika Rao',
    roleTitle: 'CRM Specialist',
    initials: 'DR',
    bgClass: 'bg-violet-700',
    textClass: 'text-white',
    ringClass: 'ring-violet-200',
    Icon: Users,
  },
};

export function inferRolePortalFromTitle(roleTitle: string): PortalId {
  const r = roleTitle.toLowerCase();
  if (r.includes('cashier')) return 'pos';
  if (r.includes('store manager') || r.includes('store admin')) return 'store-admin';
  if (r.includes('inventory') || r.includes('floor lead')) return 'store-inventory';
  if (r.includes('finance')) return 'finance';
  if (r.includes('hr')) return 'staff-management';
  if (r.includes('sales')) return 'pos';
  return 'staff-management';
}

export function RoleAvatar({
  portalId,
  nameOverride,
  roleOverride,
  size = 'md',
  showOnline = true,
}: {
  portalId: PortalId;
  nameOverride?: string;
  roleOverride?: string;
  size?: 'sm' | 'md' | 'lg';
  showOnline?: boolean;
}) {
  const profile = ROLE_AVATAR_MAP[portalId] ?? ROLE_AVATAR_MAP['super-admin'];
  const Icon = profile.Icon;
  const initials = nameOverride
    ? nameOverride
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('')
    : profile.initials;

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-[11px]' // 32px x 32px (design.md Avatar Small)
      : size === 'lg'
        ? 'h-16 w-16 text-lg' // 64px x 64px (design.md Avatar Large)
        : 'h-10 w-10 text-xs'; // 40px x 40px (design.md Avatar Medium)

  const badgeSize =
    size === 'sm'
      ? 'h-3.5 w-3.5 -bottom-0.5 -right-0.5'
      : size === 'lg'
        ? 'h-6 w-6 bottom-0 right-0'
        : 'h-4 w-4 -bottom-0.5 -right-0.5';

  const iconSize = size === 'sm' ? 'h-2 w-2' : size === 'lg' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-md font-mono-num font-bold ring-1 ${sizeClass} ${profile.bgClass} ${profile.textClass} ${profile.ringClass}`}
      title={`${nameOverride ?? profile.personaName} — ${roleOverride ?? profile.roleTitle}`}
      aria-label={`${nameOverride ?? profile.personaName} (${roleOverride ?? profile.roleTitle})`}
    >
      <span>{initials}</span>
      <span
        className={`absolute flex items-center justify-center rounded-full border border-white bg-zinc-950 text-white ${badgeSize}`}
      >
        <Icon className={iconSize} />
      </span>
      {showOnline && size !== 'sm' && (
        <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
      )}
    </div>
  );
}
