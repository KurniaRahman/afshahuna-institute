import { CheckCircle2, Clock } from 'lucide-react';
import { ROLE_LABELS, type UserRole } from '@/lib/auth/rbac';

interface ModulePlaceholderProps {
  title: string;
  ticket: string;
  description: string;
  allowedRoles: UserRole[];
  currentRole: UserRole;
}

export function ModulePlaceholder({
  title,
  ticket,
  description,
  allowedRoles,
  currentRole,
}: ModulePlaceholderProps) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3 py-1 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#00A650]" aria-hidden="true" />
          Akses Diizinkan ({ROLE_LABELS[currentRole]})
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F7F5] px-3 py-1 text-xs font-semibold text-[#4B5563]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Jadwal Implementasi: {ticket}
        </span>
      </div>

      <h1 className="mt-4 font-heading text-2xl font-bold text-[#111827]">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{description}</p>

      <div className="mt-5 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] p-4 text-xs text-[#4B5563]">
        <p className="font-semibold text-[#111827]">Peran yang Diizinkan (RBAC):</p>
        <p className="mt-1">{allowedRoles.map((r) => ROLE_LABELS[r]).join(', ')}</p>
      </div>
    </div>
  );
}
