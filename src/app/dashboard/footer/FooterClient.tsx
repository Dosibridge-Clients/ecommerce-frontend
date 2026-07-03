'use client';

import { useState } from 'react';
import api from '@/services/api';
import { CheckCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function FooterClient({ initialSettings }: { initialSettings: any }) {
  const [siteName, setSiteName] = useState(initialSettings?.site_name || 'DOSISHOP.');
  const [aboutText, setAboutText] = useState(initialSettings?.about_text || '');
  const [address, setAddress] = useState(initialSettings?.address || '');
  const [phone, setPhone] = useState(initialSettings?.phone || '');
  const [email, setEmail] = useState(initialSettings?.email || '');
  const [facebookUrl, setFacebookUrl] = useState(initialSettings?.facebook_url || '');
  const [twitterUrl, setTwitterUrl] = useState(initialSettings?.twitter_url || '');
  const [instagramUrl, setInstagramUrl] = useState(initialSettings?.instagram_url || '');
  const [youtubeUrl, setYoutubeUrl] = useState(initialSettings?.youtube_url || '');
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const { data: session } = useSession();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('site_name', siteName);
    formData.append('about_text', aboutText);
    formData.append('address', address);
    formData.append('phone', phone);
    formData.append('email', email);
    formData.append('facebook_url', facebookUrl);
    formData.append('twitter_url', twitterUrl);
    formData.append('instagram_url', instagramUrl);
    formData.append('youtube_url', youtubeUrl);

    try {
      const token = (session as any)?.accessToken || (session as any)?.user?.accessToken;
      const res = await api.put('/products/footer/', formData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const result = res.data;
      
      if (result && result.id) {
        setMessage({ type: 'success', text: 'Footer settings updated successfully!' });
      } else {
        throw new Error('Update failed, invalid response format');
      }
    } catch (error: any) {
      console.error('Error updating footer settings:', error);
      let errorMsg = 'Failed to update footer settings.';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMsg = error.response.data;
        } else if (error.response.data.detail) {
          errorMsg = error.response.data.detail;
        } else {
          errorMsg = JSON.stringify(error.response.data);
        }
      } else if (error.message) {
        errorMsg = error.message;
      }
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111] rounded-lg shadow-sm border border-gray-200 dark:border-white/5 dark:border-white/5 overflow-hidden">
      <form onSubmit={handleSubmit} className="p-6 space-y-8">
        
        {message && (
          <div className={`p-4 rounded-md text-sm font-bold flex items-center gap-2 ${
            message.type === 'success' ? 'bg-green-100 text-green-900 border border-green-300' : 'bg-red-100 text-red-900 border border-red-300'
          }`}>
            {message.type === 'success' && <CheckCircle className="w-5 h-5" />}
            {message.text}
          </div>
        )}

        {/* --- SITE INFO --- */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 border-b border-gray-200 dark:border-white/5 pb-2">Footer Store Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Site/Brand Name</label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Store Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Store Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">About Text</label>
              <textarea
                rows={3}
                value={aboutText}
                onChange={(e) => setAboutText(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Physical Address</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
          </div>
        </div>

        {/* --- SOCIAL LINKS --- */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 border-b border-gray-200 dark:border-white/5 pb-2">Social Media Links</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Facebook URL</label>
              <input
                type="url"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/..."
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Instagram URL</label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">Twitter URL</label>
              <input
                type="url"
                value={twitterUrl}
                onChange={(e) => setTwitterUrl(e.target.value)}
                placeholder="https://twitter.com/..."
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-white">YouTube URL</label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg p-2.5 text-sm text-gray-900 dark:text-white focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 dark:border-white/5 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className={`px-8 py-3 rounded-lg text-sm font-bold text-white shadow-md transition-all
              ${isLoading
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-black hover:bg-gray-800 hover:shadow-lg'
              }`}
          >
            {isLoading ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
