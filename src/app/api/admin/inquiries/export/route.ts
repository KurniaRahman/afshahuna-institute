import { NextRequest, NextResponse } from 'next/server';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import {
  getAdminInquiries,
  type InquiryStatus,
  type InquiryType,
} from '@/lib/data/inquiries';

function escapeCsvCell(value: string | null | undefined): string {
  const raw = value ?? '';
  // Guard against spreadsheet formula injection and properly quote RFC-4180 cells
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    const message = err instanceof ForbiddenError ? err.message : 'Akses ditolak.';
    return NextResponse.json({ error: message }, { status: 403 });
  }

  const sp = request.nextUrl.searchParams;
  const typeParam = sp.get('type');
  const statusParam = sp.get('status');
  const qParam = sp.get('q') || undefined;

  const type: InquiryType | undefined =
    typeParam === 'program' || typeParam === 'proofreading' ? typeParam : undefined;
  const status: InquiryStatus | undefined =
    statusParam === 'baru' ||
    statusParam === 'dihubungi' ||
    statusParam === 'terkonfirmasi' ||
    statusParam === 'batal'
      ? statusParam
      : undefined;

  const rows = await getAdminInquiries({ type, status, q: qParam });

  const headers = [
    'ID',
    'Tanggal Masuk',
    'Tipe',
    'Nama Lengkap',
    'Nomor WhatsApp',
    'Email',
    'Program / Jenis Dokumen',
    'Mode / Estimasi Volume',
    'Status',
    'Catatan',
  ];

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) =>
      [
        row.id,
        row.createdAt,
        row.inquiryType,
        row.fullName,
        row.whatsappNumber,
        row.email,
        row.inquiryType === 'program' ? row.programTitle : row.documentType,
        row.inquiryType === 'program' ? row.selectedMode : row.estimatedVolume,
        row.status,
        row.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
  const today = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="pendaftar-afshahuna-${today}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
