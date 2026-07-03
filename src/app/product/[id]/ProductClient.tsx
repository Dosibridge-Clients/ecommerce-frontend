"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useDosiCartStore } from '@/store/useDosiCartStore';
import { useRouter } from 'next/navigation';
import { backendAPI } from '@/services/backendAPI';
import { Star, MessageSquare } from 'lucide-react';

interface ReviewData {
  id: number;
  user: {
    id: number;
    email: string;
    first_name?: string;
    last_name?: string;
  };
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export default function ProductClient({ product, relatedProducts }: { product: any, relatedProducts: any[] }) {
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { addItem } = useDosiCartStore();
  const router = useRouter();

  // Reviews — use the reviews embedded in the product response from the backend
  const productReviews: ReviewData[] = (product.reviews || []).filter((r: ReviewData) => r.is_approved);

  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  
  // Review Form State
  const [formRating, setFormRating] = useState(5);
  const [formComment, setFormComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const averageRating = productReviews.length > 0 
    ? productReviews.reduce((acc, curr) => acc + curr.rating, 0) / productReviews.length 
    : 0;

  // Build image gallery from product data
  const productImg = product.image_url || `https://picsum.photos/seed/${product.id}/500/500`;
  // Use additional images from the backend if available, otherwise repeat the main image
  const additionalImages = (product.images || []).map((img: any) => img.image_url).filter(Boolean);
  const images = additionalImages.length > 0 
    ? [productImg, ...additionalImages] 
    : [productImg, productImg, productImg];

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      title: product.name,
      image: product.image_url || `https://picsum.photos/seed/${product.id}/300/300`,
      price: Number(product.price || 0)
    }, quantity);
  };

  const handleBuyNow = () => {
    addItem({
      id: product.id,
      title: product.name,
      image: product.image_url || `https://picsum.photos/seed/${product.id}/300/300`,
      price: Number(product.price || 0)
    }, quantity);
    router.push('/checkout');
  };

  // Get display name for a review author
  const getReviewerName = (rev: ReviewData) => {
    if (rev.user?.first_name) {
      return `${rev.user.first_name}${rev.user.last_name ? ' ' + rev.user.last_name : ''}`;
    }
    return rev.user?.email || 'Anonymous';
  };

  return (
    <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[1200px] py-8">
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-8 font-medium">
        <Link href="/" className="hover:text-black">Home</Link>
        <span className="mx-2">›</span>
        <Link href="/products" className="hover:text-black cursor-pointer">Products</Link>
        <span className="mx-2">›</span>
        {product.category && (
          <>
            <Link href={`/products?category=${product.category.id}`} className="hover:text-black cursor-pointer">
              {product.category.name}
            </Link>
            <span className="mx-2">›</span>
          </>
        )}
        <span className="text-gray-400">{product.name}</span>
      </div>

      <div className="bg-white p-4 sm:p-6 flex flex-col md:flex-row gap-6 md:gap-12 mb-12">
        {/* Left Side: Images */}
        <div className="w-full md:w-[45%] flex flex-col">
          <div className="w-full aspect-square border border-gray-200 flex items-center justify-center p-8 mb-4 overflow-hidden group cursor-zoom-in">
            { }
            <img 
              src={images[activeImage]} 
              alt={product.name} 
              className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-150"
            />
          </div>
          <div className="flex gap-4">
            {images.map((img: string, idx: number) => (
              <button 
                key={idx} 
                onClick={() => setActiveImage(idx)}
                className={`w-24 h-24 border p-2 flex items-center justify-center ${activeImage === idx ? 'border-black' : 'border-gray-200'}`}
              >
                { }
                <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Product Info */}
        <div className="w-full md:w-[55%] flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            {averageRating > 0 ? (
              <>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      className={`${i < Math.round(averageRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500 font-semibold">({productReviews.length} customer reviews)</span>
              </>
            ) : (
              <span className="text-xs text-gray-400 font-medium">No reviews yet</span>
            )}
            <span className="text-gray-300 text-xs">|</span>
            <button 
              onClick={() => {
                setActiveTab('reviews');
                document.getElementById('product-tabs-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-blue-600 text-xs hover:underline font-semibold"
            >
              Add your review
            </button>
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            {product.name}
          </h1>

          <p className="text-gray-500 text-sm italic mb-8 leading-relaxed">
            {product.description || `${product.name} — high quality product available at our store. Get free shipping on orders over 2500 BDT.`}
          </p>

          <div className="text-3xl font-normal text-black mb-8">
            ৳{Number(product.price || 0).toFixed(2)}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
            {/* Quantity Selector */}
            <div className="flex items-center border border-gray-200 h-12 w-full sm:w-32">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors border-r border-gray-200"
              >
                -
              </button>
              <div className="flex-1 flex items-center justify-center font-medium">
                {quantity}
              </div>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors border-l border-gray-200"
              >
                +
              </button>
            </div>

            {/* Action Buttons */}
            <button 
              onClick={handleAddToCart}
              className="bg-primary hover:bg-blue-700 text-white font-bold px-6 h-10 flex items-center justify-center text-xs tracking-wide transition-colors rounded-md"
            >
              + ADD TO CART
            </button>
          
          </div>

          <hr className="border-gray-100 mb-6" />

          <div className="space-y-3 text-sm">
            <div className="flex">
              <span className="w-24 text-gray-600 font-medium">Availability:</span>
              <span className={`font-medium ${product.stock > 0 ? 'text-[#32b53f]' : 'text-red-500'}`}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
            <div className="flex">
              <span className="w-24 text-gray-600 font-medium">SKU:</span>
              <span className="text-gray-500">{product.slug || `sku_${product.id}`}</span>
            </div>
            {product.brand && (
              <div className="flex">
                <span className="w-24 text-gray-600 font-medium">Brand:</span>
                <span className="text-gray-500">{product.brand.name}</span>
              </div>
            )}
            {product.category && (
              <div className="flex">
                <span className="w-24 text-gray-600 font-medium">Category:</span>
                <span className="text-gray-500">{product.category.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab Switchers */}
      <div id="product-tabs-section" className="border-b border-gray-200 mb-8 flex justify-center gap-4 sm:gap-8">
        <button 
          onClick={() => setActiveTab('description')}
          className={`font-bold tracking-widest text-sm pb-4 border-b-2 transition-colors ${
            activeTab === 'description' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-black'
          }`}
        >
          DESCRIPTION
        </button>
        <button 
          onClick={() => setActiveTab('reviews')}
          className={`font-bold tracking-widest text-sm pb-4 border-b-2 transition-colors ${
            activeTab === 'reviews' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-black'
          }`}
        >
          REVIEWS ({productReviews.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="mb-16">
        {activeTab === 'description' ? (
          <div className="bg-white p-6 border border-gray-100 rounded-lg">
            <h3 className="font-bold text-gray-900 mb-4 text-lg">Product Description</h3>
            <p className="text-gray-600 leading-relaxed text-sm mb-4">
              {product.description || `${product.name} is designed with precision engineering to elevate your setup.`}
            </p>
            {product.variants && product.variants.length > 0 && (
              <>
                <h4 className="font-bold text-gray-900 mb-2 text-sm">Available Variants:</h4>
                <ul className="list-disc list-inside text-gray-600 text-sm space-y-1.5">
                  {product.variants.map((v: any) => (
                    <li key={v.id}>{v.name} (SKU: {v.sku}){v.price_modifier > 0 ? ` — +৳${Number(v.price_modifier).toFixed(2)}` : ''}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
                <MessageSquare size={18} className="text-gray-500" />
                Customer Reviews
              </h3>

              {productReviews.length === 0 ? (
                <div className="border border-gray-200 border-dashed rounded-xl p-8 text-center text-gray-500">
                  <p className="font-medium text-gray-700">No reviews yet for this product</p>
                  <p className="text-xs mt-1">Be the first to share your thoughts!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {productReviews.map((rev) => (
                    <div key={rev.id} className="border border-gray-100 p-4 rounded-xl space-y-2.5 bg-gray-50/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                            <img 
                              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(getReviewerName(rev))}&background=random&color=fff`} 
                              alt={getReviewerName(rev)} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="font-bold text-sm text-gray-900">{getReviewerName(rev)}</div>
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(rev.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </div>

                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            size={12} 
                            className={`${i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} 
                          />
                        ))}
                      </div>

                      <p className="text-gray-600 text-sm leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Write a Review Form */}
            <div className="lg:col-span-5 bg-gray-50/50 border border-gray-100 p-6 rounded-2xl">
              <h3 className="font-bold text-gray-900 text-lg mb-4">Write a Review</h3>
              
              {submitSuccess ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-sm font-medium">
                  Thank you! Your review has been submitted successfully.
                </div>
              ) : (
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!formComment.trim()) return;
                  setIsSubmitting(true);
                  setSubmitError("");
                  try {
                    await backendAPI.createReview({
                      product_id: product.id,
                      rating: formRating,
                      comment: formComment.trim(),
                    });
                    setFormRating(5);
                    setFormComment("");
                    setSubmitSuccess(true);
                    setTimeout(() => setSubmitSuccess(false), 5000);
                  } catch (err: any) {
                    const detail = err?.response?.data?.detail;
                    if (detail === 'Product already reviewed') {
                      setSubmitError("You have already reviewed this product.");
                    } else if (err?.response?.status === 401) {
                      setSubmitError("Please log in to submit a review.");
                    } else {
                      setSubmitError("Failed to submit review. Please try again.");
                    }
                    console.error("Failed to submit review:", err);
                  } finally {
                    setIsSubmitting(false);
                  }
                }} className="space-y-4">
                  {submitError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm font-medium">
                      {submitError}
                    </div>
                  )}

                  {/* Rating Selector */}
                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-gray-700">Your Rating</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFormRating(star)}
                          className="p-0.5 focus:outline-none"
                        >
                          <Star 
                            size={20} 
                            className={`${star <= formRating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 hover:text-amber-300'}`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment Textarea */}
                  <div className="space-y-1">
                    <label htmlFor="form-comment" className="block text-xs font-semibold text-gray-700">Review Message</label>
                    <textarea
                      id="form-comment"
                      required
                      rows={4}
                      value={formComment}
                      onChange={(e) => setFormComment(e.target.value)}
                      placeholder="Share your thoughts about this product..."
                      className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-lg p-2.5 focus:outline-none transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-black hover:bg-gray-800 text-white font-bold p-3 rounded-lg text-xs tracking-wider transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? "SUBMITTING..." : "SUBMIT REVIEW"}
                  </button>
                </form>
              )}
            </div>

          </div>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-6 uppercase tracking-wider text-center">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
            {relatedProducts.map((p) => (
              <Link href={`/product/${p.id}`} key={p.id} className="group flex flex-col h-full hover:shadow-md transition-shadow p-3 border border-transparent hover:border-gray-100 rounded">
                <div className="relative aspect-square w-full mb-3">
                   { }
                  <img 
                    src={p.image_url || `https://picsum.photos/seed/${p.id}/300/300`} 
                    alt={p.name} 
                    className="w-full h-full object-cover rounded" 
                  />
                </div>
                <div className="flex flex-col flex-grow text-center">
                  <h3 className="text-sm text-gray-800 line-clamp-2 mb-2 group-hover:text-black transition-colors font-medium">
                    {p.name}
                  </h3>
                  <div className="mt-auto">
                    <div className="text-black text-sm font-bold">
                      ৳{Number(p.price || 0).toFixed(2)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
