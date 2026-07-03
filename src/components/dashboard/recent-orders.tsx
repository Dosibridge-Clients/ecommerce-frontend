"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import Link from "next/link";
import { ChevronRight, ArrowUpDown, MoreHorizontal, FileText, CheckCircle2, Clock, XCircle } from "lucide-react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
} from '@tanstack/react-table';

type Order = {
  id: string;
  customer_name: string;
  customer_email: string;
  amount: string;
  status?: string;
  created_at?: string;
};

const columnHelper = createColumnHelper<Order>();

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

const columns = [
  columnHelper.accessor('id', {
    header: 'Order',
    cell: info => <span className="font-semibold text-gray-900 dark:text-white">#{String(info.getValue()).slice(0, 8)}</span>,
  }),
  columnHelper.accessor('customer_name', {
    header: 'Customer',
    cell: info => (
      <div>
        <div className="font-medium text-gray-900 dark:text-white">{info.getValue()}</div>
        <div className="text-xs text-gray-500 dark:text-neutral-500">{info.row.original.customer_email}</div>
      </div>
    ),
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: info => {
      const status = info.getValue() || 'Pending';
      return (
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusClass(status)}`}>
          {getStatusIcon(status)}
          <span className="capitalize">{status}</span>
        </div>
      );
    },
  }),
  columnHelper.accessor('amount', {
    header: ({ column }) => (
      <div 
        className="flex items-center gap-1 cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
        onClick={column.getToggleSortingHandler()}
      >
        Amount <ArrowUpDown size={14} />
      </div>
    ),
    cell: info => <span className="font-bold text-gray-900 dark:text-white">${parseFloat(info.getValue() || '0').toFixed(2)}</span>,
  }),
  columnHelper.display({
    id: 'actions',
    cell: () => (
      <button className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
        <MoreHorizontal size={18} />
      </button>
    ),
  }),
];

export function RecentOrders({ initialData }: { initialData?: any }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => backendAPI.getDashboardStats(),
    staleTime: 30_000,
    initialData,
  });

  // Dummy fallback data if api doesn't provide recent_sales
  const fallbackOrders = [
    { id: "ORD-7291", customer_name: "Liam Carter", customer_email: "liam@example.com", amount: "1249.99", status: "completed" },
    { id: "ORD-7290", customer_name: "Emma Davis", customer_email: "emma.d@example.com", amount: "349.50", status: "processing" },
    { id: "ORD-7289", customer_name: "Noah Wilson", customer_email: "n.wilson@example.com", amount: "89.00", status: "completed" },
    { id: "ORD-7288", customer_name: "Olivia Martinez", customer_email: "olivia.m@example.com", amount: "2199.00", status: "pending" },
    { id: "ORD-7287", customer_name: "William Taylor", customer_email: "will.t@example.com", amount: "45.00", status: "cancelled" },
  ];

  const data = stats?.recent_sales?.length ? stats.recent_sales : fallbackOrders;

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl flex flex-col h-full shadow-sm"
    >
      <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Orders</h3>
          <p className="text-sm text-gray-500 dark:text-neutral-500">Latest successful transactions.</p>
        </div>
        <Link 
          href="/dashboard/orders" 
          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg text-sm font-medium text-gray-900 dark:text-white transition-colors flex items-center gap-1"
        >
          <FileText size={14} /> All Orders
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50/50 dark:bg-black/20 text-gray-500 dark:text-neutral-400">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="px-6 py-4 font-medium text-xs uppercase tracking-wider">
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
          <tbody className="divide-y divide-gray-100 dark:divide-white/5">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-neutral-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    Loading orders...
                  </div>
                </td>
              </tr>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-neutral-500 flex flex-col items-center gap-2">
                  <FileText size={32} className="text-gray-300 dark:text-neutral-700" />
                  <p>No recent orders found.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
