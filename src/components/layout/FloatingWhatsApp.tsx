import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/navigation';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
}

export function FloatingWhatsApp({ whatsappNumber }: FloatingWhatsAppProps) {
  return (
    <a
      href={buildWhatsAppUrl(
        whatsappNumber,
        'Assalamualaikum admin Afshahuna Institute, saya ingin berkonsultasi mengenai program kelas dan layanan.'
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Konsultasi WhatsApp Afshahuna Institute"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#00A650] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#008f45] focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">Konsultasi WA</span>
    </a>
  );
}
