import { and, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from '@/db';
import { inquiries, programs } from '@/db/schema';

export type InquiryType = 'program' | 'proofreading';
export type InquiryStatus = 'baru' | 'dihubungi' | 'terkonfirmasi' | 'batal';

export interface AdminInquiryItem {
  id: string;
  inquiryType: InquiryType;
  programId: string | null;
  programTitle: string | null;
  fullName: string;
  whatsappNumber: string;
  email: string | null;
  selectedMode: string | null;
  documentType: string | null;
  estimatedVolume: string | null;
  notes: string | null;
  status: InquiryStatus;
  createdAt: string;
}

export async function getAdminInquiries(filters?: {
  type?: InquiryType;
  status?: InquiryStatus;
  q?: string;
}): Promise<AdminInquiryItem[]> {
  if (!db) return [];

  try {
    const conditions = [];
    if (filters?.type) conditions.push(eq(inquiries.inquiryType, filters.type));
    if (filters?.status) conditions.push(eq(inquiries.status, filters.status));
    if (filters?.q?.trim()) {
      const pattern = `%${filters.q.trim()}%`;
      conditions.push(
        or(
          ilike(inquiries.fullName, pattern),
          ilike(inquiries.whatsappNumber, pattern),
          ilike(inquiries.email, pattern),
          ilike(inquiries.documentType, pattern),
          ilike(inquiries.notes, pattern)
        )
      );
    }

    const rows = await db
      .select({
        id: inquiries.id,
        inquiryType: inquiries.inquiryType,
        programId: inquiries.programId,
        programTitle: programs.title,
        fullName: inquiries.fullName,
        whatsappNumber: inquiries.whatsappNumber,
        email: inquiries.email,
        selectedMode: inquiries.selectedMode,
        documentType: inquiries.documentType,
        estimatedVolume: inquiries.estimatedVolume,
        notes: inquiries.notes,
        status: inquiries.status,
        createdAt: inquiries.createdAt,
      })
      .from(inquiries)
      .leftJoin(programs, eq(inquiries.programId, programs.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(inquiries.createdAt));

    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}
