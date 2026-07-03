'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import api from '@/services/api';
import { UploadCloud, CheckCircle, Trash2, Plus, Edit2, X } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function HeroSlidesClient({ initialSlides }: { initialSlides: any }) {
  const [slides, setSlides] = useState<any[]>(
    Array.isArray(initialSlides) ? initialSlides : initialSlides?.results || []
  );
  const [isEditing, setIsEditing] = useState(false);
  const [currentSlide, setCurrentSlide] = useState<any | null>(null);
  
  // Form State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    badge: '',
    title: '',
    subtitle: '',
    tags: '',
    discount_badge: '',
    button_text: 'Shop Now',
    link: '',
    order: 0,
    is_active: true
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const { data: session } = useSession();

  const handleEdit = (slide: any) => {
    setCurrentSlide(slide);
    setFormData({
      badge: slide.badge || '',
      title: slide.title || '',
      subtitle: slide.subtitle || '',
      tags: slide.tags || '',
      discount_badge: slide.discount_badge || '',
      button_text: slide.button_text || 'Shop Now',
      link: slide.link || '',
      order: slide.order || 0,
      is_active: slide.is_active
    });
    setImageFile(null);
    setIsEditing(true);
    setMessage(null);
  };

  const handleAddNew = () => {
    if (slides.length >= 3) {
      setMessage({ type: 'error', text: 'Maximum 3 slides allowed.' });
      return;
    }
    setCurrentSlide(null);
    setFormData({
      badge: '',
      title: '',
      subtitle: '',
      tags: '',
      discount_badge: '',
      button_text: 'Shop Now',
      link: '',
      order: slides.length,
      is_active: true
    });
    setImageFile(null);
    setIsEditing(true);
    setMessage(null);
  };

  const handleDelete = async (id: number) => {
    toast('Are you sure you want to delete this slide?', {
      description: 'This action cannot be undone.',
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            const token = (session as any)?.accessToken;
            await api.delete(`/products/hero-slides/${id}/`, {
              headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            setSlides(slides => slides.filter(s => s.id !== id));
            toast.success('Slide deleted successfully');
          } catch (error) {
            console.error(error);
            toast.error('Failed to delete slide');
          }
        },
      },
      cancel: {
        label: 'Cancel',
        onClick: () => {},
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const data = new FormData();
    if (imageFile) data.append('image', imageFile);
    
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, String(value));
    });

    try {
      const token = (session as any)?.accessToken;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      let res;
      if (currentSlide) {
        res = await api.put(`/products/hero-slides/${currentSlide.id}/`, data, { headers });
      } else {
        res = await api.post('/products/hero-slides/', data, { headers });
      }

      const updatedSlide = res.data;

      if (currentSlide) {
        setSlides(slides.map(s => s.id === updatedSlide.id ? updatedSlide : s));
        setMessage({ type: 'success', text: 'Slide updated successfully!' });
      } else {
        setSlides([...slides, updatedSlide]);
        setMessage({ type: 'success', text: 'Slide created successfully!' });
      }
      setIsEditing(false);
    } catch (error: any) {
      console.error(error);
      setMessage({ type: 'error', text: 'Failed to save slide' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Hero Slides</h1>
          <p className="text-sm text-neutral-400 mt-1">Manage the carousel slides on the home page (Max 3).</p>
        </div>
        {!isEditing && slides.length < 3 && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 bg-emerald-500 text-gray-900 dark:text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)]"
          >
            <Plus size={16} /> Add Slide
          </button>
        )}
      </div>

      {message && (
        <div className={`p-4 mb-6 rounded-md text-sm font-bold flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-100 text-green-900 border border-green-300' : 'bg-red-100 text-red-900 border border-red-300'
        }`}>
          {message.type === 'success' && <CheckCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      {isEditing ? (
        <div className="bg-white dark:bg-[#111] rounded-xl shadow-sm border border-gray-200 dark:border-white/5 overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-white/5 dark:border-white/5 bg-gray-50">
            <h2 className="font-bold text-lg">{currentSlide ? 'Edit Slide' : 'New Slide'}</h2>
            <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-gray-900 dark:text-white">
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Badge</label>
                <input type="text" value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. BRAND DAY" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Main Title (Required)</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. RFL HOUSEWARE BRAND DAY" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Subtitle</label>
                <input type="text" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. Committed to Quality" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Tags (Comma separated)</label>
                <input type="text" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. Free Delivery, Discount Vouchers" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Discount Circular Badge</label>
                <input type="text" value={formData.discount_badge} onChange={e => setFormData({...formData, discount_badge: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. FLAT 15% OFF" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Button Text</label>
                <input type="text" value={formData.button_text} onChange={e => setFormData({...formData, button_text: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. Shop Now" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Target Link</label>
                <input type="text" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="e.g. /products?brand=rfl" />
              </div>
              
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="rounded border-gray-200 dark:border-white/5 text-indigo-600 focus:ring-indigo-500" />
                  Is Active
                </label>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Display Order</label>
                <input type="number" value={formData.order} onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 0})} className="w-full rounded-md border border-gray-200 dark:border-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-white/5 dark:border-white/5">
              <label className="block text-sm font-bold text-gray-700 mb-2">Slide Product Image</label>
              {currentSlide?.image_url && !imageFile && (
                <img src={currentSlide.image_url} alt="Current" className="h-32 w-auto object-contain mb-4 bg-gray-50 rounded border p-2" />
              )}
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-200 dark:border-white/5 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-8 h-8 mb-2 text-gray-500" />
                    <p className="mb-1 text-sm text-gray-600"><span className="font-bold">Click to upload</span></p>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setImageFile(e.target.files[0]);
                    }
                  }} />
                </label>
              </div>
              {imageFile && (
                <div className="mt-2 text-sm text-blue-700 font-bold flex items-center gap-2">
                  <CheckCircle size={16} /> Selected: {imageFile.name}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" disabled={isLoading} className="px-6 py-2 text-sm font-medium text-white bg-black rounded-lg hover:bg-gray-800 disabled:opacity-50">
                {isLoading ? 'Saving...' : 'Save Slide'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slides.map((slide) => (
            <div key={slide.id} className="bg-white dark:bg-[#111] rounded-xl shadow-sm border border-gray-200 dark:border-white/5 overflow-hidden flex flex-col">
              <div className="h-40 bg-gray-100 relative p-4 flex items-center justify-center">
                {slide.image_url ? (
                  <img src={slide.image_url} alt={slide.title} className="max-h-full max-w-full object-contain drop-shadow-md" />
                ) : (
                  <span className="text-gray-400 font-medium">No Image</span>
                )}
                {!slide.is_active && (
                  <div className="absolute top-2 left-2 bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded">
                    Inactive
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded">
                  Order: {slide.order}
                </div>
              </div>
              
              <div className="p-4 flex-1 flex flex-col">
                <div className="text-xs font-bold text-purple-600 mb-1">{slide.badge}</div>
                <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{slide.title}</h3>
                <p className="text-sm text-gray-500 mb-4 line-clamp-1">{slide.subtitle}</p>
                
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-200 dark:border-white/5 dark:border-white/5">
                  <button onClick={() => handleEdit(slide)} className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm font-medium">
                    <Edit2 size={14} /> Edit
                  </button>
                  <button onClick={() => handleDelete(slide.id)} className="text-red-600 hover:text-red-800 flex items-center gap-1 text-sm font-medium">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {slides.length === 0 && (
            <div className="col-span-full py-12 text-center bg-white dark:bg-[#111]/5 rounded-xl border-2 border-dashed border-white/10">
              <p className="text-neutral-400 font-medium mb-2">No slides found.</p>
              <button onClick={handleAddNew} className="text-emerald-500 font-bold hover:underline">
                Create your first slide
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
