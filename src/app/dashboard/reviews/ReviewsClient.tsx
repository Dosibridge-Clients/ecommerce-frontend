"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import { 
  Search, ChevronLeft, ChevronRight, Loader2, Eye, Trash2, 
  Star, MessageSquare, Calendar, CheckCircle2, XCircle, X, AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Review } from "@/types";
import { toast } from "sonner";

export default function AdminReviewsClient() {
  const { status } = useSession();
  const queryClient = useQueryClient();

  const ITEMS_PER_PAGE = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortBy, setSortBy] = useState("-created_at");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch reviews
  const { data: reviewsData, isLoading, isError, error } = useQuery({
    queryKey: ['admin-reviews', currentPage, searchQuery, ratingFilter, sortBy],
    queryFn: async () => {
      const params: Record<string, any> = {
        page: currentPage,
        page_size: ITEMS_PER_PAGE,
      };
      if (searchQuery) params.search = searchQuery;
      if (ratingFilter !== "all") params.rating = ratingFilter;
      if (sortBy) params.ordering = sortBy;
      
      const data = await backendAPI.getReviews(params);
      return data;
    },
    enabled: status === "authenticated",
  });

  const reviews = reviewsData?.results || (Array.isArray(reviewsData) ? reviewsData : []);
  const totalItems = reviewsData?.count || reviews.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  // Delete review mutation
  const deleteMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      return await backendAPI.deleteReview(reviewId);
    },
    onMutate: async (reviewId: string) => {
      setIsViewModalOpen(false);
      await queryClient.cancelQueries({ queryKey: ['admin-reviews'] });
      queryClient.setQueriesData({ queryKey: ['admin-reviews'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.filter((r: any) => String(r.id) !== String(reviewId));
        return old.results ? { ...old, results: newItems, count: Math.max(0, old.count - 1) } : newItems;
      });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.error('Failed to delete review');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success('Review deleted successfully');
    }
  });



  // Filters moved above

  // View Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingReview, setViewingReview] = useState<Review | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<Review | null>(null);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, ratingFilter, sortBy]);

  // Local filtering and sorting logic moved to backend API

  const openViewModal = (review: Review) => {
    setViewingReview(review);
    setIsViewModalOpen(true);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star 
            key={i} 
            size={14} 
            className={`${i < rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-700'}`} 
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900 dark:text-white">Product Reviews</h1>
          <p className="text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">Read and moderate customer reviews</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl">
        <div className="flex flex-wrap items-center gap-4 w-full">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-neutral-500" />
            </div>
            <input 
              type="text" 
              placeholder="Search by product, customer, or comment..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-neutral-500"
            />
          </div>
          
          {/* Rating Filter */}
          <select 
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>



          {/* Sorting */}
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white sm:ml-auto"
          >
            <option value="-created_at">Sort: Newest First</option>
            <option value="created_at">Sort: Oldest First</option>
            <option value="-rating">Sort: Rating High-Low</option>
            <option value="rating">Sort: Rating Low-High</option>
          </select>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white dark:bg-[#111] shadow-2xl border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto relative min-h-[300px]">

          {isError && (
            <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-[#111]/50 z-10 backdrop-blur-sm">
              <p className="text-rose-500 font-bold text-center">
                Error loading reviews.<br/>
                <span className="text-xs font-normal opacity-80">{error?.message}</span>
              </p>
            </div>
          )}

          <table className="w-full text-sm text-left">
            <thead className="text-[10px] uppercase tracking-widest bg-gray-50 dark:bg-[#141414]/50 text-neutral-500 border-b border-gray-200 dark:border-white/5">
              <tr>
                <th className="px-6 py-5 font-semibold">Product</th>
                <th className="px-6 py-5 font-semibold">Customer</th>
                <th className="px-6 py-5 font-semibold">Rating</th>
                <th className="px-6 py-5 font-semibold">Review Message</th>
                <th className="px-6 py-5 font-semibold">Review Date</th>
                <th className="px-6 py-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/5 text-gray-600 dark:text-neutral-300">
              {reviews && reviews.map((review: Review) => (
                <tr key={review.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  {/* Product Image & Name */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-white/5 flex-shrink-0 border border-white/10 overflow-hidden flex items-center justify-center">
                        {review.product_image ? (
                          <img src={review.product_image} alt={review.product_name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-xs text-neutral-600 font-medium">No Img</div>
                        )}
                      </div>
                      <div className="font-bold text-sm text-gray-900 dark:text-white group-hover:text-emerald-400 transition-colors max-w-[150px] truncate">
                        {review.product_name}
                      </div>
                    </div>
                  </td>

                  {/* Customer Name */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-white/5 flex-shrink-0 border border-white/10 overflow-hidden flex items-center justify-center">
                        <img 
                          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(review.customer_name || 'Customer')}&background=random&color=fff`} 
                          alt={review.customer_name} 
                          className="h-full w-full object-cover" 
                        />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{review.customer_name}</div>
                        <div className="text-xs text-neutral-500 mt-0.5">{review.customer_email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="px-6 py-5">
                    {renderStars(review.rating)}
                  </td>

                  {/* Review Message (Truncated) */}
                  <td className="px-6 py-5 max-w-xs">
                    <div className="text-gray-500 dark:text-neutral-400 truncate text-sm">
                      {review.comment}
                    </div>
                  </td>

                  {/* Review Date */}
                  <td className="px-6 py-5 text-gray-500 dark:text-neutral-400 text-xs">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-neutral-600" />
                      {new Date(review.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => openViewModal(review)}
                        className="h-8 w-8 rounded-md bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-200 dark:bg-white/10 flex items-center justify-center transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setReviewToDelete(review);
                        }}
                        disabled={deleteMutation.isPending}
                        className="h-8 w-8 rounded-md bg-rose-500/10 text-rose-500 hover:text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-colors disabled:opacity-50"
                        title="Delete Review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && (!reviews || reviews.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Star size={28} className="text-neutral-700" />
                      <p className="text-base font-medium text-gray-500 dark:text-neutral-400">No reviews found.</p>
                      <p className="text-xs">Try adjusting your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center">
                    <div className="flex justify-center items-center">
                      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl">
          <p className="text-sm text-gray-500 dark:text-neutral-400">
            Showing <span className="text-white font-medium">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="text-white font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, totalItems)}</span> of <span className="text-white font-medium">{totalItems}</span> results
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-white px-4">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Read / View Detail Modal */}
      {isViewModalOpen && viewingReview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-[#141414]/30">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="text-emerald-500" size={20} />
                Review Details
              </h2>
              <button 
                onClick={() => setIsViewModalOpen(false)}
                className="text-neutral-500 hover:text-gray-900 dark:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Product Info */}
              <div className="flex items-center gap-4 bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5">
                <div className="h-12 w-12 rounded-lg bg-gray-100 dark:bg-white/5 flex-shrink-0 border border-white/10 overflow-hidden flex items-center justify-center">
                  {viewingReview.product_image ? (
                    <img src={viewingReview.product_image} alt={viewingReview.product_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-xs text-neutral-600 font-medium">No Img</div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Product Reviewed</div>
                  <div className="text-gray-900 dark:text-white font-bold text-base mt-0.5">{viewingReview.product_name}</div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Customer</div>
                  <div className="text-gray-900 dark:text-white font-semibold mt-1">{viewingReview.customer_name}</div>
                  <div className="text-xs text-gray-500 dark:text-neutral-400">{viewingReview.customer_email}</div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Date Submitted</div>
                  <div className="text-gray-900 dark:text-white font-semibold mt-1">
                    {new Date(viewingReview.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div>
                <div className="text-xs text-neutral-500 uppercase tracking-wider font-semibold mb-1">Rating</div>
                {renderStars(viewingReview.rating)}
              </div>

              {/* Review Comment */}
              <div className="space-y-1">
                <div className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Review Message</div>
                <div className="bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5 text-gray-600 dark:text-neutral-300 text-sm leading-relaxed max-h-40 overflow-y-auto">
                  {viewingReview.comment}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-[#141414]/30">
              <button 
                onClick={() => setIsViewModalOpen(false)}
                className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 hover:bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-neutral-300 px-4 py-2 rounded-xl font-bold text-xs transition-colors"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {reviewToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-[#111] border border-rose-500/20 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-4 border border-rose-500/20 text-rose-500">
                  <AlertTriangle size={32} />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Review?</h2>
                <p className="text-sm text-gray-500 dark:text-neutral-400 mb-6">
                  Are you sure you want to delete this review by <span className="font-bold text-gray-900 dark:text-white">"{reviewToDelete.customer_name}"</span>? This action cannot be undone.
                </p>
                
                <div className="flex w-full gap-3">
                  <button 
                    onClick={() => setReviewToDelete(null)}
                    className="flex-1 bg-gray-50 dark:bg-[#141414] hover:bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      deleteMutation.mutate(String(reviewToDelete.id));
                      setReviewToDelete(null);
                    }}
                    disabled={deleteMutation.isPending}
                    className="flex-1 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {deleteMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : null}
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
