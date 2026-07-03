"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion } from "framer-motion";
import { Wand2, Loader2, Save, ArrowLeft, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

export default function DashdarkEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    price: "",
    targetAudience: "",
    features: "",
    keyword: "",
    image_url: "",
  });

  const [generatedData, setGeneratedData] = useState<{
    headline?: string;
    introduction?: string;
    bullet_points?: string[];
    specs?: Record<string, string>;
    cta?: string;
  } | null>(null);

  // Unwrap params
  const unwrappedParams = React.use(params);
  const productId = unwrappedParams.id;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';
        const res = await axios.get(`${API_URL}/products/${productId}/`);
        const product = res.data;

        setFormData({
          name: product.name || "",
          brand: product.category?.name || "",
          price: product.price?.toString() || "",
          targetAudience: "",
          features: "",
          keyword: "",
          image_url: product.image_url || "",
        });

        // Mocking generated data with actual data
        setGeneratedData({
          headline: product.name,
          introduction: product.description,
          bullet_points: []
        });

      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    if (productId) fetchProduct();
  }, [productId]);

  const handleGenerateAI = async () => {
    try {
      setIsGenerating(true);
      const featuresArray = formData.features.split("\n").filter((f) => f.trim() !== "");

      const res = await fetch("/api/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          features: featuresArray,
        }),
      });

      if (!res.ok) throw new Error("Failed to generate AI description");

      const data = await res.json();
      setGeneratedData(data);
    } catch (error) {
      console.error(error);
      alert("Error generating content. Please ensure API is accessible.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!session?.accessToken) {
      alert("You must be logged in to save products.");
      return;
    }

    try {
      setIsSaving(true);

      const payload = {
        name: formData.name,
        price: parseFloat(formData.price) || 0,
        description: (generatedData?.introduction || "") + "\n\n" + (generatedData?.bullet_points?.join("\n") || ""),
        stock: 100,
        is_active: true,
        image_url: formData.image_url || `https://picsum.photos/seed/${formData.name}/600/800`,
        category_name: formData.brand || "General",
      };

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';
      const token = (session as any).accessToken;

      await axios.put(`${API_URL}/products/${productId}/`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      router.push('/dashboard/products');
    } catch (e: any) {
      console.error(e);
      alert(e.response?.data?.detail || "Failed to update product.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="animate-spin text-emerald-500 h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href="/dashboard/products" className="text-neutral-500 hover:text-white transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-3xl font-bold text-white tracking-tight">Edit Product</h1>
          </div>
          <p className="text-neutral-500 text-sm ml-8">Update product details or regenerate AI copy.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold text-sm transition-colors shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Update Product
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Input Form */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/50 to-emerald-500/0" />
            <h3 className="text-lg font-bold text-white mb-6">Core Details</h3>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Premium Wireless Headphones"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#141414] border border-white/5 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Brand</label>
                  <input
                    type="text"
                    placeholder="e.g. Sony"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full bg-[#141414] border border-white/5 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Price ($)</label>
                  <input
                    type="number"
                    placeholder="299.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-[#141414] border border-white/5 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#0a0a0a] border border-emerald-500/20 rounded-2xl p-6 shadow-[0_0_30px_rgba(16,185,129,0.05)]"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Wand2 className="text-emerald-500" size={20} /> AI Generation Prompts
              </h3>
              <button
                onClick={handleGenerateAI}
                disabled={isGenerating || !formData.name}
                className="flex items-center gap-2 bg-white/5 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 px-4 py-2 rounded-lg font-medium text-sm transition-all disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                Regenerate
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Target Audience</label>
                <input
                  type="text"
                  placeholder="e.g. Audiophiles, Commuters"
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  className="w-full bg-[#141414] border border-white/5 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">SEO Keyword</label>
                <input
                  type="text"
                  placeholder="e.g. best noise canceling headphones"
                  value={formData.keyword}
                  onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
                  className="w-full bg-[#141414] border border-white/5 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Key Features (One per line)</label>
                <textarea
                  rows={4}
                  placeholder="30-hour battery life&#10;Active noise cancellation"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full bg-[#141414] border border-white/5 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none transition-colors resize-none"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Generated Output */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 shadow-2xl flex flex-col"
        >
          <h3 className="text-lg font-bold text-white mb-6">Generated Content</h3>

          {generatedData ? (
            <div className="space-y-6 flex-1">
              <div>
                <label className="block text-sm font-medium text-emerald-500 mb-2">Headline</label>
                <input
                  defaultValue={generatedData.headline}
                  className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-3 text-white font-semibold outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-emerald-500 mb-2">Introduction</label>
                <textarea
                  defaultValue={generatedData.introduction}
                  rows={4}
                  className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-3 text-white outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-emerald-500 mb-2">Features / Bullets</label>
                <div className="space-y-2">
                  {generatedData.bullet_points?.map((bullet, idx) => (
                    <textarea
                      key={idx}
                      defaultValue={bullet}
                      rows={2}
                      className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-3 text-white outline-none resize-none text-sm"
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2 flex items-center gap-2">
                  <ImageIcon size={14} /> Image URL
                </label>
                <input
                  placeholder="https://example.com/image.png"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-3 text-neutral-300 outline-none text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-40 border-2 border-dashed border-white/10 rounded-2xl p-8">
              <Wand2 className="h-16 w-16 text-neutral-500" />
              <div>
                <p className="text-lg font-medium text-white mb-1">Awaiting AI Generation</p>
                <p className="text-sm text-neutral-400">Fill out the prompts and hit Generate to automatically create compelling product copy.</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
