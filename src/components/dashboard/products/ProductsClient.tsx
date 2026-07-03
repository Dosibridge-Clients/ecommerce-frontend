"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { productAPI } from "@/services/productAPI";
import { useProductStore } from "@/store/productStore";
import { 
  Search, Filter, Plus, Box, Loader2, Edit, Trash2, Eye, 
  CheckSquare, Square, Trash, ChevronLeft, ChevronRight, Package, ArrowUpDown
} from "lucide-react";
import { ProductFormModal } from "./ProductFormModal";
import { ProductViewModal } from "./ProductViewModal";
import { ProductDeleteModal } from "./ProductDeleteModal";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
} from '@tanstack/react-table';

export function ProductsClient() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  
  const { 
    searchQuery, setSearchQuery, 
    statusFilter, setStatusFilter,
    categoryFilter, setCategoryFilter,
    minPrice, setMinPrice,
    maxPrice, setMaxPrice,
    stockFilter, setStockFilter,
    sortBy, setSortBy,
    selectedRowIds, toggleRowSelection, selectAll, clearSelection,
    openForm, openView, openDelete
  } = useProductStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const ITEMS_PER_PAGE = 10;

  const { data: productsData, isLoading, isError, error } = useQuery({
    queryKey: ['products', currentPage, searchQuery, statusFilter, categoryFilter, minPrice, maxPrice, stockFilter, sortBy],
    queryFn: async () => {
      const token = (session as any)?.accessToken;
      const params: Record<string, any> = {
        page: currentPage,
        page_size: ITEMS_PER_PAGE,
      };
      if (searchQuery) params.search = searchQuery;
      if (categoryFilter !== 'all') params.category__name = categoryFilter; // It uses category name from frontend
      if (statusFilter !== 'all') params.is_active = statusFilter === 'active';
      if (stockFilter !== 'all') {
        if (stockFilter === 'in_stock') params.stock__gt = 0;
        if (stockFilter === 'out_of_stock') params.stock = 0;
      }
      if (minPrice) params.price__gte = minPrice;
      if (maxPrice) params.price__lte = maxPrice;
      if (sortBy) params.ordering = sortBy;

      const data = await productAPI.getProducts(token, params);
      return data;
    },
    enabled: status !== "loading",
  });

  const productsRaw = productsData?.results || (Array.isArray(productsData) ? productsData : []);
  const totalItems = productsData?.count || productsRaw.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const products = Array.isArray(productsData) 
    ? productsRaw.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
    : productsRaw;

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const token = (session as any)?.accessToken;
      if (!token) throw new Error("No token");
      return await productAPI.bulkDeleteProducts(ids, token);
    },
    onMutate: async (ids: number[]) => {
      await queryClient.cancelQueries({ queryKey: ['products'] });
      const previousProducts = queryClient.getQueryData(['products']);
      queryClient.setQueryData(['products'], (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.filter((p: any) => !ids.includes(p.id));
        if (old.results) {
          return { ...old, results: newItems, count: Math.max(0, old.count - ids.length) };
        }
        return newItems;
      });
      return { previousProducts };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousProducts) queryClient.setQueryData(['products'], context.previousProducts);
      alert("Failed to bulk delete products: " + err.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      clearSelection();
    }
  });

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, categoryFilter, minPrice, maxPrice, stockFilter, sortBy]);

  const columnHelper = createColumnHelper<any>();

  const columns = useMemo(() => [
    columnHelper.display({
      id: 'selection',
      header: () => {
        const isAllSelected = products.length > 0 && products.every((p: any) => selectedRowIds.has(p.id));
        return (
          <button 
            onClick={() => {
              if (isAllSelected) {
                clearSelection();
              } else {
                selectAll(products.map((p: any) => p.id));
              }
            }} 
            className="text-gray-400 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white"
          >
            {isAllSelected ? <CheckSquare className="text-emerald-500" size={18} /> : <Square size={18} />}
          </button>
        );
      },
      cell: info => {
        const product = info.row.original;
        const isSelected = selectedRowIds.has(product.id);
        return (
          <button onClick={() => toggleRowSelection(product.id)} className="text-gray-400 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white">
            {isSelected ? <CheckSquare className="text-emerald-500" size={18} /> : <Square size={18} />}
          </button>
        );
      },
    }),
    columnHelper.accessor('name', {
      header: 'Product',
      cell: info => {
        const product = info.row.original;
        return (
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-[#141414] flex-shrink-0 border border-gray-200 dark:border-white/10 overflow-hidden relative flex items-center justify-center">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <Box size={20} className="text-gray-400 dark:text-neutral-600" />
              )}
            </div>
            <div className="font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {product.name}
            </div>
          </div>
        );
      },
    }),
    columnHelper.accessor(row => row.category?.name || row.brand, {
      id: 'category',
      header: 'Category / Brand',
      cell: info => (
        <span className="bg-gray-100 dark:bg-white/5 px-2.5 py-1 rounded-md border border-gray-200 dark:border-white/5 text-xs text-gray-600 dark:text-neutral-400">
          {info.getValue() || "Uncategorized"}
        </span>
      ),
    }),
    columnHelper.accessor('price', {
      header: ({ column }) => (
        <div 
          className="flex items-center gap-1 cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={column.getToggleSortingHandler()}
        >
          Price <ArrowUpDown size={14} />
        </div>
      ),
      cell: info => <span className="font-bold text-gray-900 dark:text-white">৳{parseFloat(info.getValue()).toFixed(2)}</span>,
    }),
    columnHelper.accessor('stock', {
      header: ({ column }) => (
        <div 
          className="flex items-center gap-1 cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={column.getToggleSortingHandler()}
        >
          Stock <ArrowUpDown size={14} />
        </div>
      ),
      cell: info => {
        const stock = info.getValue();
        return (
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              stock > 10 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 
              stock > 0 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 
              'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'
            }`} />
            <span className="text-gray-700 dark:text-neutral-300 font-medium">{stock} units</span>
          </div>
        );
      },
    }),
    columnHelper.accessor('is_active', {
      header: 'Status',
      cell: info => {
        const isActive = info.getValue();
        return isActive ? (
          <span className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 text-[10px] uppercase tracking-widest px-2.5 py-1 rounded border border-emerald-200 dark:border-emerald-500/20 font-bold">Active</span>
        ) : (
          <span className="bg-gray-100 dark:bg-neutral-500/10 text-gray-600 dark:text-neutral-400 text-[10px] uppercase tracking-widest px-2.5 py-1 rounded border border-gray-200 dark:border-neutral-500/20 font-bold">Draft</span>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: () => <div className="text-right w-full">Actions</div>,
      cell: info => {
        const product = info.row.original;
        return (
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => openView(product)} className="p-1.5 text-gray-400 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-md transition-colors" title="View">
              <Eye size={16} />
            </button>
            <button onClick={() => openForm('edit', product)} className="p-1.5 text-gray-400 dark:text-neutral-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-md transition-colors" title="Edit">
              <Edit size={16} />
            </button>
            <button onClick={() => openDelete(product)} className="p-1.5 text-gray-400 dark:text-neutral-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-md transition-colors" title="Delete">
              <Trash2 size={16} />
            </button>
          </div>
        );
      },
    }),
  ], [selectedRowIds, products, openView, openForm, openDelete, clearSelection, columnHelper, selectAll, toggleRowSelection]);

  const table = useReactTable({
    data: products,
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
          <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900 dark:text-white">Products</h1>
          <p className="text-gray-500 dark:text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">Manage your inventory and product listings</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedRowIds.size > 0 && (
            <button
              onClick={() => {
                if(window.confirm(`Are you sure you want to delete ${selectedRowIds.size} products?`)) {
                  bulkDeleteMutation.mutate(Array.from(selectedRowIds));
                }
              }}
              disabled={bulkDeleteMutation.isPending}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20 font-bold text-sm rounded-xl transition-all border border-rose-200 dark:border-rose-500/20 disabled:opacity-50"
            >
              <Trash size={16} /> {bulkDeleteMutation.isPending ? 'Deleting...' : `Delete (${selectedRowIds.size})`}
            </button>
          )}
          <button 
            onClick={() => openForm('add')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all active:scale-95 text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          >
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center gap-4 justify-between bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/5 p-4 rounded-2xl shadow-sm">
        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-4 w-full">
          <div className="relative w-full xl:w-80 shrink-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400 dark:text-neutral-500" />
            </div>
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full">
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 rounded-xl px-3 p-2">
              <Filter size={14} className="text-gray-400 dark:text-neutral-500" />
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent text-sm focus:outline-none text-gray-900 dark:text-white w-28"
              >
                <option value="all">All Categories</option>
                <option value="electronics">Electronics</option>
                <option value="clothing">Clothing</option>
                <option value="home">Home</option>
              </select>
            </div>

            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>

            <select 
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
            >
              <option value="all">All Stock</option>
              <option value="in_stock">In Stock</option>
              <option value="out_of_stock">Out of Stock</option>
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
              <option value="price">Sort: Price Low-High</option>
              <option value="-price">Sort: Price High-Low</option>
              <option value="stock">Sort: Low Stock First</option>
              <option value="-stock">Sort: High Stock First</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0a0a0a] shadow-sm dark:shadow-2xl border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden relative min-h-[400px]">
        {isError && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-sm z-10">
            <p className="text-rose-500 font-bold text-center">
              Error loading products.<br/>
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
                    <th key={header.id} className={`px-6 py-4 font-semibold whitespace-nowrap ${header.id === 'selection' ? 'w-10' : ''}`}>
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
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex justify-center items-center">
                      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => {
                  const isSelected = selectedRowIds.has(row.original.id);
                  return (
                    <tr key={row.id} className={`transition-colors group ${isSelected ? 'bg-emerald-50 dark:bg-emerald-500/5' : 'hover:bg-gray-50 dark:hover:bg-white/[0.02]'}`}>
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-gray-500 dark:text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Package size={28} className="text-gray-300 dark:text-neutral-700" />
                      <p className="text-base font-medium text-gray-500 dark:text-neutral-400">No products found.</p>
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

      {/* Modals */}
      <ProductFormModal />
      <ProductViewModal />
      <ProductDeleteModal />
    </div>
  );
}
