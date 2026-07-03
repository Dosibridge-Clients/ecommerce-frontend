"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import { Search, ChevronLeft, ChevronRight, Edit, Loader2, Plus, Eye, Trash2, Users, AlertTriangle, ArrowUpDown, Shield } from "lucide-react";
import { CustomerFormModal } from "@/components/dashboard/customers/CustomerFormModal";
import { CustomerViewModal } from "@/components/dashboard/customers/CustomerViewModal";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
} from '@tanstack/react-table';

export default function AdminCustomersClient() {
  const { status } = useSession();
  const queryClient = useQueryClient();

  const ITEMS_PER_PAGE = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("-date_joined");
  const [currentPage, setCurrentPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);

  const { data: customersData, isLoading, isError, error } = useQuery({
    queryKey: ['admin-customers', currentPage, searchQuery, roleFilter, sortBy],
    queryFn: async () => {
      const params: Record<string, any> = {
        page: currentPage,
        page_size: ITEMS_PER_PAGE,
      };
      if (searchQuery) params.search = searchQuery;
      if (roleFilter === "admin") params.is_staff = true;
      if (roleFilter === "customer") params.is_staff = false;
      if (sortBy) params.ordering = sortBy;
      
      const data = await backendAPI.getCustomers(params);
      return data;
    },
    enabled: status === "authenticated",
  });

  const customersRaw = customersData?.results || (Array.isArray(customersData) ? customersData : []);
  const totalItems = customersData?.count || customersRaw.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const customers = Array.isArray(customersData) 
    ? customersRaw.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
    : customersRaw;

  const deleteMutation = useMutation({
    mutationFn: async (customerId: string | number) => {
      return await backendAPI.deleteCustomer(customerId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
      toast.success('Customer deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete customer');
    }
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [viewingCustomer, setViewingCustomer] = useState<any>(null);
  const [customerToDelete, setCustomerToDelete] = useState<any>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, sortBy]);

  const openCreateModal = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  const openEditModal = (customer: any) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const openViewModal = (customer: any) => {
    setViewingCustomer(customer);
    setIsViewModalOpen(true);
  };

  const columnHelper = createColumnHelper<any>();

  const columns = useMemo(() => [
    columnHelper.accessor('first_name', {
      header: 'Customer',
      cell: info => {
        const user = info.row.original;
        return (
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-500 font-bold text-sm shrink-0 border border-emerald-200 dark:border-emerald-500/20">
              {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-base text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {user.first_name} {user.last_name}
                {(!user.first_name && !user.last_name) && <span className="text-gray-400 dark:text-neutral-500 italic text-sm font-normal">No name provided</span>}
              </div>
            </div>
          </div>
        );
      },
    }),
    columnHelper.accessor('email', {
      header: 'Contact Info',
      cell: info => {
        const user = info.row.original;
        return (
          <div>
            <div className="font-medium text-gray-700 dark:text-white">{user.email}</div>
            {user.phone_number && <div className="text-xs text-gray-500 dark:text-neutral-500 mt-1">{user.phone_number}</div>}
          </div>
        );
      }
    }),
    columnHelper.accessor('is_staff', {
      header: 'Role',
      cell: info => {
        const isStaff = info.getValue();
        return (
          <span className={`px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold border rounded-md inline-flex items-center gap-1.5 ${
            isStaff 
              ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20' 
              : 'bg-gray-100 dark:bg-transparent text-gray-600 dark:text-neutral-400 border-gray-200 dark:border-white/10'
          }`}>
            {isStaff && <Shield size={12} />}
            {isStaff ? 'Admin' : 'Customer'}
          </span>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: () => <div className="text-right w-full">Actions</div>,
      cell: info => {
        const user = info.row.original;
        return (
          <div className="flex items-center justify-end gap-2">
            <button 
              onClick={() => openViewModal(user)}
              className="h-8 w-8 rounded-md bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 flex items-center justify-center transition-colors inline-flex"
              title="View Customer"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button 
              onClick={() => openEditModal(user)}
              className="h-8 w-8 rounded-md bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 flex items-center justify-center transition-colors inline-flex"
              title="Edit Customer"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setCustomerToDelete(user);
              }}
              disabled={deleteMutation.isPending}
              className="h-8 w-8 rounded-md bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 flex items-center justify-center transition-colors inline-flex disabled:opacity-50"
              title="Delete Customer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    })
  ], [columnHelper, deleteMutation.isPending]);

  const table = useReactTable({
    data: customers,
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
          <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900 dark:text-white">Customers</h1>
          <p className="text-gray-500 dark:text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">Manage your store's registered users</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all active:scale-95 text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)] w-full sm:w-auto justify-center"
        >
          <Plus size={18} /> Add Customer
        </button>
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
              placeholder="Search customers..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full">
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
            >
              <option value="all">All Roles</option>
              <option value="admin">Administrators</option>
              <option value="customer">Customers</option>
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

            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white ml-auto"
            >
              <option value="-date_joined">Sort: Newest First</option>
              <option value="date_joined">Sort: Oldest First</option>
              <option value="first_name">Sort: Name A-Z</option>
              <option value="-first_name">Sort: Name Z-A</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0a0a0a] shadow-sm dark:shadow-2xl border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden relative min-h-[400px]">
        {isError && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-sm z-10">
            <p className="text-rose-500 font-bold text-center">
              Error loading customers.<br/>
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
                    <th key={header.id} className="px-8 py-5 font-semibold whitespace-nowrap">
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
                  <td colSpan={4} className="px-8 py-16 text-center">
                    <div className="flex justify-center items-center">
                      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => (
                  <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-8 py-5 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-8 py-16 text-center text-gray-500 dark:text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users size={28} className="text-gray-300 dark:text-neutral-700" />
                      <p className="text-base font-medium text-gray-500 dark:text-neutral-400">No customers found.</p>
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

      {/* Modal */}
      <CustomerFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        customer={editingCustomer} 
      />

      <CustomerViewModal 
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        customer={viewingCustomer}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {customerToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-rose-500/20 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center mb-4 border border-rose-200 dark:border-rose-500/20 text-rose-500">
                  <AlertTriangle size={32} />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Customer?</h2>
                <p className="text-sm text-gray-500 dark:text-neutral-400 mb-6">
                  Are you sure you want to delete <span className="font-bold text-gray-900 dark:text-white">"{customerToDelete.first_name || customerToDelete.email}"</span>? This action cannot be undone.
                </p>
                
                <div className="flex w-full gap-3">
                  <button 
                    onClick={() => setCustomerToDelete(null)}
                    className="flex-1 bg-gray-100 dark:bg-[#141414] hover:bg-gray-200 dark:hover:bg-white/5 border border-transparent dark:border-white/5 text-gray-900 dark:text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      deleteMutation.mutate(customerToDelete.id);
                      setCustomerToDelete(null);
                    }}
                    disabled={deleteMutation.isPending}
                    className="flex-1 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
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
