"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import {
  Search, ChevronLeft, ChevronRight, Package, Trash2, Loader2,
  Image as ImageIcon
} from "lucide-react";
import { OrderActions } from "../orders/order-actions";
import { toast } from "sonner";
import { OrderItem } from "@/types";



export default function AdminOrderItemsPage() {
  const { status } = useSession();
  const queryClient = useQueryClient();

  const { data: orderItems, isLoading, isError, error } = useQuery({
    queryKey: ["admin-order-items"],
    queryFn: async () => {
      return await backendAPI.getAllOrderItems();
    },
    enabled: status === "authenticated",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  const deleteMutation = useMutation({
    mutationFn: async ({ itemId, productId, quantity }: { itemId: number, productId: string | number, quantity: number }) => {
      await backendAPI.deleteOrderItemAdmin(itemId);
      try {
        if (productId) {
          const product = await backendAPI.getProductById(productId);
          if (product && product.stock !== undefined) {
            await backendAPI.updateProduct(productId, { stock: product.stock + quantity });
          }
        }
      } catch (e) { console.error("Failed to sync stock", e); }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-order-items"] });
      toast.success('Order item deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete order item');
    }
  });

  const filteredItems = useMemo(() => {
    const itemsArray = (orderItems as any)?.results || (Array.isArray(orderItems) ? orderItems : []);
    if (!itemsArray || itemsArray.length === 0) return [];

    const filtered = itemsArray.filter((item: OrderItem) => {
      const searchStr = searchQuery.toLowerCase();
      const matchesSearch =
        (item.name || "").toLowerCase().includes(searchStr) ||
        String(item.order_id).includes(searchStr) ||
        (item.customer_name || "").toLowerCase().includes(searchStr) ||
        (item.customer_email || "").toLowerCase().includes(searchStr) ||
        (item.customer_phone || "").toLowerCase().includes(searchStr);

      const matchesStatus =
        statusFilter === "all"
          ? true
          : item.order_status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });

    filtered.sort((a: OrderItem, b: OrderItem) => {
      if (sortBy === "newest") return (Number(b.id) || 0) - (Number(a.id) || 0);
      if (sortBy === "oldest") return (Number(a.id) || 0) - (Number(b.id) || 0);
      if (sortBy === "price_high") return (b.price || 0) - (a.price || 0);
      if (sortBy === "price_low") return (a.price || 0) - (b.price || 0);
      if (sortBy === "qty_high") return (b.quantity || 0) - (a.quantity || 0);
      if (sortBy === "qty_low") return (a.quantity || 0) - (b.quantity || 0);
      return 0;
    });

    return filtered;
  }, [orderItems, searchQuery, statusFilter, sortBy]);

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      Delivered: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      Processing: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      Shipped: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      Cancelled: "bg-neutral-500/10 text-neutral-500 border-neutral-500/20",
      Pending: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    };
    return map[s] || map["Pending"];
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-serif font-bold tracking-tight text-white">
          Order Items
        </h1>
        <p className="text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">
          Manage all order items across every order
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl">
        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-4 w-full">
          <div className="relative w-full xl:w-80 shrink-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-neutral-500" />
            </div>
            <input
              type="text"
              placeholder="Search by name, order ID, or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#141414] border border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-white placeholder-neutral-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#141414] border border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#141414] border border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-white ml-auto"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="price_high">Sort: Price High-Low</option>
              <option value="price_low">Sort: Price Low-High</option>
              <option value="qty_high">Sort: Qty High-Low</option>
              <option value="qty_low">Sort: Qty Low-High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      {!isLoading && filteredItems.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Total Items</p>
            <p className="text-2xl font-bold text-white mt-1">{filteredItems.length}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Total Quantity</p>
            <p className="text-2xl font-bold text-white mt-1">
              {filteredItems.reduce((sum: number, i: OrderItem) => sum + i.quantity, 0)}
            </p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Total Revenue</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              ৳{filteredItems.reduce((sum: number, i: OrderItem) => sum + (i.subtotal || 0), 0).toFixed(2)}
            </p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Avg Price</p>
            <p className="text-2xl font-bold text-white mt-1">
              ৳{(filteredItems.reduce((sum: number, i: OrderItem) => sum + (i.price || 0), 0) / filteredItems.length).toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#0a0a0a] shadow-2xl border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto relative min-h-[300px]">

          {isError && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]/50 z-10">
              <p className="text-rose-500 font-bold text-center">
                Error loading order items.<br />
                <span className="text-xs font-normal opacity-80">{(error as any)?.message}</span>
              </p>
            </div>
          )}

          <table className="w-full text-sm text-left">
            <thead className="text-[10px] uppercase tracking-widest bg-[#141414]/50 text-neutral-500 border-b border-white/5">
              <tr>
                <th className="px-4 py-5 font-semibold">Order #</th>
                <th className="px-4 py-5 font-semibold">Customer</th>
                <th className="px-4 py-5 font-semibold">Phone</th>
                <th className="px-4 py-5 font-semibold">Email</th>
                <th className="px-4 py-5 font-semibold">Status</th>
                <th className="px-4 py-5 font-semibold">Product</th>
                <th className="px-4 py-5 font-semibold">Unit Price</th>
                <th className="px-4 py-5 font-semibold">Qty</th>
                <th className="px-4 py-5 font-semibold">Subtotal</th>
                <th className="px-6 py-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-neutral-300">
              {paginatedItems &&
                paginatedItems.map((item: OrderItem) => {
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-white/[0.02] transition-colors group"
                    >
                      {/* Order ID */}
                      <td className="px-4 py-4 font-medium tracking-widest text-neutral-400">
                        #{String(item.order_id).padStart(4, "0")}
                      </td>

                      {/* Customer Name */}
                      <td className="px-4 py-4 text-white text-sm font-medium">
                        {item.customer_name}
                      </td>

                      {/* Phone */}
                      <td className="px-4 py-4 text-neutral-400 text-xs">
                        {item.customer_phone}
                      </td>

                      {/* Email */}
                      <td className="px-4 py-4 text-neutral-400 text-xs">
                        {item.customer_email}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <span
                          className={`px-3 py-1 text-[10px] uppercase tracking-widest font-bold border rounded-md ${statusBadge(item.order_status || "Pending")}`}
                        >
                          {item.order_status || "Pending"}
                        </span>
                      </td>

                      {/* Product */}
                      <td className="px-4 py-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-[#141414] border border-white/10 shrink-0 flex items-center justify-center">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon size={16} className="text-neutral-600" />
                          )}
                        </div>
                        <span className="font-medium text-white line-clamp-2 leading-tight">
                          {item.name}
                        </span>
                      </td>

                      {/* Unit Price */}
                      <td className="px-4 py-4">
                        <span className="text-neutral-300">
                          ৳{(item.price || 0).toFixed(2)}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="px-4 py-4">
                        <span className="text-white font-medium">
                          {item.quantity}
                        </span>
                      </td>

                      {/* Subtotal */}
                      <td className="px-4 py-4 font-bold text-emerald-400">
                        ৳{(item.subtotal || 0).toFixed(2)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <OrderActions orderId={Number(item.order_id)} />
                          <button
                            onClick={() => {
                              toast(`Delete "${item.name}" from Order #${item.order_id}?`, {
                                description: 'This action cannot be undone.',
                                action: {
                                  label: 'Delete',
                                  onClick: () => {
                                    if (item.id) {
                                      deleteMutation.mutate({ itemId: Number(item.id), productId: item.product_id as string | number, quantity: item.quantity || 1 });
                                    }
                                  },
                                },
                                cancel: {
                                  label: 'Cancel',
                                  onClick: () => {},
                                },
                              });
                            }}
                            disabled={deleteMutation.isPending}
                            className="p-2 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {!isLoading &&
                (!filteredItems || filteredItems.length === 0) && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-8 py-16 text-center text-neutral-500"
                    >
                      <div className="flex flex-col items-center justify-center">
                        <Package size={40} className="text-neutral-700 mb-3" />
                        <p className="text-base font-medium">
                          No order items found.
                        </p>
                        <p className="text-xs mt-1">
                          Order items will appear here when customers place
                          orders.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              {isLoading && (
                <tr>
                  <td colSpan={10} className="px-8 py-16 text-center">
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
        <div className="flex items-center justify-between bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl">
          <p className="text-sm text-neutral-400">
            Showing{" "}
            <span className="text-white font-medium">
              {(currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>{" "}
            to{" "}
            <span className="text-white font-medium">
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredItems.length)}
            </span>{" "}
            of{" "}
            <span className="text-white font-medium">
              {filteredItems.length}
            </span>{" "}
            results
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-[#141414] border border-white/5 text-neutral-400 hover:text-white hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-white px-4">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-[#141414] border border-white/5 text-neutral-400 hover:text-white hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
