import { TopUtilityBar } from '@/components/layout/TopUtilityBar';
import { MainNavbar } from '@/components/layout/MainNavbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp';
import { getSiteSettings } from '@/lib/data/site';

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { general, announcement } = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#FFFFFF]">
      <TopUtilityBar general={general} announcement={announcement} />
      <MainNavbar general={general} />
      <div className="flex-1">{children}</div>
      <Footer general={general} />
      <FloatingWhatsApp whatsappNumber={general.whatsappNumber} />
    </div>
  );
}
