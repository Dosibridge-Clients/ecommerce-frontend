"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrderActions } from "./order-actions";
import { toast } from "sonner";
import { backendAPI } from "@/services/backendAPI";
import { 
  Search, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Package, 
  Plus, Minus, Trash2, ShoppingBag, Loader2, ArrowUpDown, FileText, CheckCircle2, Clock, XCircle 
} from "lucide-react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
} from '@tanstack/react-table';

const getStatusIcon = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'completed':
    case 'delivered':
      return <CheckCircle2 size={14} className="text-emerald-500" />;
    case 'pending':
    case 'processing':
      return <Clock size={14} className="text-amber-500" />;
    case 'cancelled':
    case 'failed':
      return <XCircle size={14} className="text-rose-500" />;
    default:
      return <Clock size={14} className="text-blue-500" />;
  }
};

const getStatusClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'completed':
    case 'delivered':
      return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
    case 'pending':
    case 'processing':
      return 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20';
    case 'cancelled':
    case 'failed':
      return 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20';
    default:
      return 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
  }
};

export default function AdminOrdersClient() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();

  const ITEMS_PER_PAGE = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("-created_at");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);

  const { data: ordersData, isLoading, isError, error } = useQuery({
    queryKey: ['admin-orders', currentPage, searchQuery, statusFilter, sortBy],
    queryFn: async () => {
      const params: Record<string, any> = {
        page: currentPage,
        page_size: ITEMS_PER_PAGE,
      };
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== "all") params.status = statusFilter;
      if (sortBy) params.ordering = sortBy;
      
      const data = await backendAPI.getOrders(params);
      return data;
    },
  });

  const ordersRaw = ordersData?.results || (Array.isArray(ordersData) ? ordersData : []);
  const totalItems = ordersData?.count || ordersRaw.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const orders = Array.isArray(ordersData) 
    ? ordersRaw.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
    : ordersRaw;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  // Add Item States
  const [isAddingItemToOrderId, setIsAddingItemToOrderId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [addItemQuantity, setAddItemQuantity] = useState<number>(1);

  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const data: any = await backendAPI.getProducts();
      return Array.isArray(data) ? data : (data?.results || data?.value || []);
    },
    enabled: isAddingItemToOrderId !== null,
  });

  const addItemMutation = useMutation({
    mutationFn: async ({ orderId, productId, quantity }: { orderId: string, productId: string, quantity: number }) => {
      const added = await backendAPI.addOrderItem(orderId, productId, quantity);
      try {
        const product = await backendAPI.getProductById(productId);
        if (product && product.stock !== undefined) {
          await backendAPI.updateProduct(productId, { stock: Math.max(0, product.stock - quantity) });
        }
      } catch (e) { console.error("Failed to sync stock", e); }
      return added;
    },
    onMutate: async ({ orderId, productId, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });
      
      const product = Array.isArray(products) ? (products as any[]).find(p => String(p.id) === String(productId)) : null;

      queryClient.setQueriesData({ queryKey: ['admin-orders'] }, (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((order: any) => {
          if (String(order.id) !== String(orderId)) return order;
          
          const newItems = [...(order.items || [])];
          const existingItemIndex = newItems.findIndex(i => String(i.product_id) === String(productId));
          
          if (existingItemIndex >= 0) {
            newItems[existingItemIndex] = {
              ...newItems[existingItemIndex],
              quantity: newItems[existingItemIndex].quantity + quantity
            };
          } else {
            newItems.push({
              id: Math.random().toString(), // temporary ID
              product_id: productId,
              name: product?.name || '',
              price: product?.price || 0,
              image_url: product?.image_url || product?.image || null,
              quantity: quantity
            });
          }

          const newTotal = newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0);
          return { ...order, items: newItems, total_price: newTotal };
        });
        return old.results ? { ...old, results: newOrders } : newOrders;
      });
      return {};
    },
    onError: (err, variables, context: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setIsAddingItemToOrderId(null);
      setSelectedProductId("");
      setAddItemQuantity(1);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    }
  });

  const updateItemQtyMutation = useMutation({
    mutationFn: async ({ orderId, itemId, delta, productId }: { orderId: string, itemId: string, delta: number, productId: string | number }) => {
      const updated = await backendAPI.updateOrderItemQuantity(orderId, itemId, delta);
      try {
        if (productId) {
          const product = await backendAPI.getProductById(productId);
          if (product && product.stock !== undefined) {
            await backendAPI.updateProduct(productId, { stock: Math.max(0, product.stock - delta) });
          }
        }
      } catch (e) { console.error("Failed to sync stock", e); }
      return updated;
    },
    onMutate: async ({ orderId, itemId, delta }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });

      queryClient.setQueriesData({ queryKey: ['admin-orders'] }, (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((order: any) => {
          if (String(order.id) !== String(orderId)) return order;
          const newItems = order.items.map((item: any) => {
            if (String(item.id) !== String(itemId)) return item;
            return { ...item, quantity: item.quantity + delta };
          });
          const newTotal = newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0);
          return { ...order, items: newItems, total_price: newTotal };
        });
        return old.results ? { ...old, results: newOrders } : newOrders;
      });
      return {};
    },
    onError: (err, variables, context: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    }
  });

  const deleteItemMutation = useMutation({
    mutationFn: async ({ orderId, itemId, productId, quantity }: { orderId: string, itemId: string, productId: string | number, quantity: number }) => {
      await backendAPI.deleteOrderItem(orderId, itemId);
      try {
        if (productId) {
          const product = await backendAPI.getProductById(productId);
          if (product && product.stock !== undefined) {
            await backendAPI.updateProduct(productId, { stock: product.stock + quantity });
          }
        }
      } catch (e) { console.error("Failed to sync stock", e); }
    },
    onMutate: async ({ orderId, itemId }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });

      queryClient.setQueriesData({ queryKey: ['admin-orders'] }, (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((order: any) => {
          if (String(order.id) !== String(orderId)) return order;
          const newItems = order.items.filter((item: any) => String(item.id) !== String(itemId));
          const newTotal = newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0);
          return { ...order, items: newItems, total_price: newTotal };
        });
        return old.results ? { ...old, results: newOrders } : newOrders;
      });
      return {};
    },
    onError: (err, variables, context: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.error('Failed to remove item');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Item removed successfully');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    }
  });

  const columnHelper = createColumnHelper<any>();

  const columns = useMemo(() => [
    columnHelper.display({
      id: 'expand',
      header: () => null,
      cell: info => {
        const order = info.row.original;
        const isExpanded = expandedOrderId === order.id;
        return (
          <button 
            onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
            className="text-gray-400 hover:text-gray-900 dark:text-neutral-500 dark:hover:text-white transition-colors p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-white/10"
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        );
      },
    }),
    columnHelper.accessor('id', {
      header: 'Order ID',
      cell: info => <span className="font-semibold text-gray-900 dark:text-white tracking-wider">#{String(info.getValue()).slice(0, 8)}</span>,
    }),
    columnHelper.accessor(row => row.user, {
      id: 'customer',
      header: 'Customer',
      cell: info => {
        const user = info.getValue();
        return (
          <div>
            <div className="font-semibold text-sm text-gray-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
              {user?.first_name || user?.email?.split('@')[0] || "Guest"}
            </div>
            <div className="text-xs text-gray-500 dark:text-neutral-500">{user?.email || "No email"}</div>
          </div>
        );
      }
    }),
    columnHelper.accessor('created_at', {
      header: 'Date',
      cell: info => <span className="text-gray-500 dark:text-neutral-400 text-xs font-medium uppercase tracking-wider">{new Date(info.getValue()).toLocaleDateString()}</span>,
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: info => {
        const status = info.getValue() || 'Pending';
        return (
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest border ${getStatusClass(status)}`}>
            {getStatusIcon(status)}
            <span>{status}</span>
          </div>
        );
      },
    }),
    columnHelper.accessor('items', {
      header: 'Quantity',
      cell: info => <span className="text-gray-600 dark:text-neutral-300 font-medium">{info.getValue() ? info.getValue().reduce((sum: number, item: any) => sum + item.quantity, 0) : 0} items</span>,
    }),
    columnHelper.accessor('total_price', {
      header: ({ column }) => (
        <div 
          className="flex items-center gap-1 cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={column.getToggleSortingHandler()}
        >
          Total <ArrowUpDown size={14} />
        </div>
      ),
      cell: info => <span className="font-bold text-gray-900 dark:text-white">৳{parseFloat(info.getValue() || "0").toFixed(2)}</span>,
    }),
    columnHelper.display({
      id: 'actions',
      header: () => <div className="text-right w-full">Actions</div>,
      cell: info => (
        <div className="flex justify-end">
          <OrderActions order={info.row.original} />
        </div>
      ),
    })
  ], [expandedOrderId, columnHelper]);

  const table = useReactTable({
    data: orders,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900 dark:text-white">Orders</h1>
          <p className="text-gray-500 dark:text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">Manage and track customer orders</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/5 p-4 rounded-2xl shadow-sm">
        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-4 w-full">
          <div className="relative w-full xl:w-80 shrink-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400 dark:text-neutral-500" />
            </div>
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select 
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
            >
              <option value="all">All Time</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="year">This Year</option>
            </select>

            <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 rounded-xl px-3 p-2">
              <span className="text-xs text-gray-500 dark:text-neutral-500 font-bold uppercase tracking-widest">Price</span>
              <input 
                type="number" 
                placeholder="Min" 
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="bg-transparent text-sm text-gray-900 dark:text-white w-16 focus:outline-none placeholder-gray-400 dark:placeholder-neutral-600"
              />
              <span className="text-gray-400 dark:text-neutral-600">-</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="bg-transparent text-sm text-gray-900 dark:text-white w-16 focus:outline-none placeholder-gray-400 dark:placeholder-neutral-600"
              />
            </div>

            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white ml-auto"
            >
              <option value="-created_at">Sort: Newest First</option>
              <option value="created_at">Sort: Oldest First</option>
              <option value="price_high">Sort: Price High-Low</option>
              <option value="price_low">Sort: Price Low-High</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0a0a0a] shadow-sm dark:shadow-2xl border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden relative min-h-[300px]">
        {isError && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-sm z-10">
            <p className="text-rose-500 font-bold text-center">
              Error loading orders.<br/>
              <span className="text-xs font-normal opacity-80">{error?.message}</span>
            </p>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] uppercase tracking-widest bg-gray-50 dark:bg-[#141414]/50 text-gray-500 dark:text-neutral-500 border-b border-gray-100 dark:border-white/5">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4 font-semibold whitespace-nowrap">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-gray-700 dark:text-neutral-300">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-8 py-16 text-center">
                    <div className="flex justify-center items-center">
                      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => {
                  const isExpanded = expandedOrderId === row.original.id;
                  const order = row.original;
                  
                  return (
                    <React.Fragment key={row.id}>
                      <tr className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                      
                      {/* Expanded Order Items Row */}
                      {isExpanded && (
                        <tr className="bg-gray-50/50 dark:bg-[#141414]/50 border-b border-gray-100 dark:border-white/5">
                          <td colSpan={8} className="p-0">
                            <div className="px-8 sm:px-16 py-6 border-l-2 border-emerald-500">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="text-xs uppercase tracking-widest text-gray-500 dark:text-neutral-500 font-bold flex items-center gap-2">
                                  <Package size={14} /> Order Items ({order.items?.length || 0})
                                </h4>
                                <button
                                  onClick={() => setIsAddingItemToOrderId(isAddingItemToOrderId === order.id ? null : order.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors border border-emerald-200 dark:border-emerald-500/20"
                                >
                                  <Plus size={14} /> Add Item
                                </button>
                              </div>

                              {isAddingItemToOrderId === order.id && (
                                <div className="mb-6 p-4 bg-white dark:bg-[#0a0a0a] rounded-xl border border-gray-200 dark:border-white/10 flex flex-wrap sm:flex-nowrap items-end gap-4 shadow-sm">
                                  <div className="flex-1 min-w-[200px] space-y-2">
                                    <label className="text-xs uppercase tracking-widest text-gray-500 dark:text-neutral-500 font-bold ml-1">Select Product</label>
                                    <select 
                                      value={selectedProductId}
                                      onChange={(e) => setSelectedProductId(e.target.value)}
                                      className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-lg p-2.5 text-sm focus:border-emerald-500/50 outline-none focus:ring-1 focus:ring-emerald-500/50"
                                    >
                                      <option value="">-- Choose Product --</option>
                                      {products?.map((p: any) => (
                                        <option key={p.id} value={p.id}>{p.name} (৳{parseFloat(p.price).toFixed(2)})</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="w-24 space-y-2">
                                    <label className="text-xs uppercase tracking-widest text-gray-500 dark:text-neutral-500 font-bold ml-1">Qty</label>
                                    <input 
                                      type="number" 
                                      min="1"
                                      value={addItemQuantity}
                                      onChange={(e) => setAddItemQuantity(parseInt(e.target.value) || 1)}
                                      className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-lg p-2.5 text-sm focus:border-emerald-500/50 outline-none focus:ring-1 focus:ring-emerald-500/50 text-center"
                                    />
                                  </div>
                                  <button
                                    disabled={!selectedProductId || addItemMutation.isPending}
                                    onClick={() => {
                                      const product = (products as any[])?.find((p: any) => String(p.id) === selectedProductId);
                                      if (product && addItemQuantity > product.stock) {
                                        alert(`Cannot add more than available stock (${product.stock})`);
                                        return;
                                      }
                                      addItemMutation.mutate({ orderId: order.id, productId: selectedProductId, quantity: addItemQuantity });
                                    }}
                                    className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm whitespace-nowrap shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                                  >
                                    {addItemMutation.isPending ? 'Adding...' : 'Add Product'}
                                  </button>
                                </div>
                              )}

                              {order.items && order.items.length > 0 ? (
                                <div className="bg-white dark:bg-[#050505] rounded-xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm">
                                  <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50 dark:bg-white/5 text-xs text-gray-500 dark:text-neutral-400 border-b border-gray-100 dark:border-white/5">
                                      <tr>
                                        <th className="px-6 py-3 font-medium">Product</th>
                                        <th className="px-6 py-3 font-medium">Unit Price</th>
                                        <th className="px-6 py-3 font-medium">Quantity</th>
                                        <th className="px-6 py-3 font-medium">Subtotal</th>
                                        <th className="px-6 py-3 font-medium text-right">Action</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                                      {order.items.map((item: any) => (
                                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                                          <td className="px-6 py-3">
                                            <div className="flex items-center gap-3">
                                              <div className="h-10 w-10 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#141414] border border-gray-200 dark:border-white/10 shrink-0">
                                                {item.image_url && <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />}
                                              </div>
                                              <span className="font-medium text-gray-900 dark:text-white">{item.name}</span>
                                            </div>
                                          </td>
                                          <td className="px-6 py-3 text-gray-500 dark:text-neutral-400">৳{parseFloat(item.price).toFixed(2)}</td>
                                          <td className="px-6 py-3">
                                            <div className="flex items-center gap-2">
                                              <button 
                                                onClick={() => updateItemQtyMutation.mutate({ orderId: order.id, itemId: item.id, delta: -1, productId: item.product_id })}
                                                disabled={item.quantity <= 1 || updateItemQtyMutation.isPending}
                                                className="p-1 rounded-md bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-neutral-400 disabled:opacity-50 transition-colors"
                                              >
                                                <Minus size={14} />
                                              </button>
                                              <span className="text-gray-900 dark:text-white font-medium min-w-[20px] text-center px-2">{item.quantity}</span>
                                              <button 
                                                onClick={() => {
                                                  const product = Array.isArray(products) ? (products as any[]).find((p: any) => String(p.id) === String(item.product_id)) : null;
                                                  if (product && product.stock < 1) {
                                                    alert("Out of stock!");
                                                    return;
                                                  }
                                                  updateItemQtyMutation.mutate({ orderId: order.id, itemId: item.id, delta: 1, productId: item.product_id });
                                                }}
                                                disabled={updateItemQtyMutation.isPending}
                                                className="p-1 rounded-md bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-neutral-400 transition-colors disabled:opacity-50"
                                              >
                                                <Plus size={14} />
                                              </button>
                                            </div>
                                          </td>
                                          <td className="px-6 py-3 font-bold text-emerald-600 dark:text-emerald-400">
                                            ৳{(parseFloat(item.price || "0") * item.quantity).toFixed(2)}
                                          </td>
                                          <td className="px-6 py-3 text-right">
                                            <button 
                                              onClick={() => {
                                                toast('Remove item from order?', {
                                                  description: 'This action cannot be undone.',
                                                  action: {
                                                    label: 'Remove',
                                                    onClick: () => deleteItemMutation.mutate({ orderId: order.id, itemId: item.id, productId: item.product_id, quantity: item.quantity }),
                                                  },
                                                  cancel: {
                                                    label: 'Cancel',
                                                    onClick: () => {},
                                                  },
                                                });
                                              }}
                                              disabled={deleteItemMutation.isPending}
                                              className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                                            >
                                              <Trash2 size={16} />
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500 dark:text-neutral-500 italic">No items recorded for this order.</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-8 py-16 text-center text-gray-500 dark:text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <ShoppingBag size={28} className="text-gray-300 dark:text-neutral-700" />
                      <p className="text-base font-medium text-gray-500 dark:text-neutral-400">No orders found.</p>
                      <p className="text-xs">Try adjusting your search query or filters.</p>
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
        <div className="flex items-center justify-between bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/5 p-4 rounded-2xl shadow-sm">
          <p className="text-sm text-gray-500 dark:text-neutral-400">
            Showing <span className="text-gray-900 dark:text-white font-medium">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="text-gray-900 dark:text-white font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, totalItems)}</span> of <span className="text-gray-900 dark:text-white font-medium">{totalItems}</span> results
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-gray-900 dark:text-white px-4 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
