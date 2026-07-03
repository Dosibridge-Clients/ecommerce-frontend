"use client";

import React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import Link from "next/link";
import { Users, Loader2 } from "lucide-react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';

const columnHelper = createColumnHelper<any>();

const columns = [
  columnHelper.accessor('first_name', {
    header: 'Customer',
    cell: info => {
      const user = info.row.original;
      return (
        <div className="flex items-center gap-4">
          <div className="h-8 w-8 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-500 font-bold text-xs shrink-0 border border-emerald-200 dark:border-emerald-500/20">
            {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-sm text-gray-900 dark:text-white">
              {user.first_name} {user.last_name}
              {(!user.first_name && !user.last_name) && <span className="text-gray-400 dark:text-neutral-500 italic text-xs font-normal">No name provided</span>}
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
          <div className="font-medium text-gray-700 dark:text-white text-sm">{user.email}</div>
          {user.phone_number && <div className="text-xs text-gray-500 dark:text-neutral-500">{user.phone_number}</div>}
        </div>
      );
    }
  }),
  columnHelper.accessor('date_joined', {
    header: 'Joined',
    cell: info => <span className="text-sm text-gray-600 dark:text-neutral-400">{info.getValue() ? new Date(info.getValue()).toLocaleDateString() : 'N/A'}</span>,
  })
];

export function RecentCustomers() {
  const { data: customersData, isLoading } = useQuery({
    queryKey: ['admin-customers-recent'],
    queryFn: async () => {
      return await backendAPI.getCustomers({ page: 1, page_size: 5, ordering: '-date_joined' });
    }
  });

  const customers = customersData?.results || (Array.isArray(customersData) ? customersData.slice(0, 5) : []);

  const table = useReactTable({
    data: customers,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl flex flex-col h-full shadow-sm"
    >
      <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Customers</h3>
          <p className="text-sm text-gray-500 dark:text-neutral-500">Latest users who joined your store.</p>
        </div>
        <Link 
          href="/dashboard/customers" 
          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg text-sm font-medium text-gray-900 dark:text-white transition-colors flex items-center gap-1"
        >
          <Users size={14} /> All Customers
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50/50 dark:bg-black/20 text-gray-500 dark:text-neutral-400">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="px-6 py-4 font-medium text-xs uppercase tracking-wider">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-white/5">
            {isLoading ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500 dark:text-neutral-500">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 size={16} className="animate-spin text-emerald-500" /> Loading customers...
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
                <td colSpan={3} className="px-6 py-12 text-center text-gray-500 dark:text-neutral-500">
                  <div className="flex flex-col items-center gap-2">
                    <Users size={32} className="text-gray-300 dark:text-neutral-700" />
                    <p>No recent customers found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
