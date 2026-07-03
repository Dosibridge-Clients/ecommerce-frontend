import { getFooterSettings } from '@/services/admin';
import FooterClient from './FooterClient';

export const dynamic = 'force-dynamic';

export default async function FooterSettingsPage() {
  const initialSettings = await getFooterSettings();

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Footer Settings</h1>
        <p className="text-sm text-black mt-1">Manage global footer details and contact information for the public storefront.</p>
      </div>

      <FooterClient initialSettings={initialSettings} />
    </div>
  );
}
