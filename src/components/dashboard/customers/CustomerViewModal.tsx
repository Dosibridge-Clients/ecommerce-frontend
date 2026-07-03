"use client";

import React from 'react';
import { User as UserType } from '@/types';
import { X, User, Mail, Phone, Calendar, ShieldCheck } from "lucide-react";

interface CustomerViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: UserType | null;
}

export function CustomerViewModal({ isOpen, onClose, customer }: CustomerViewModalProps) {
  if (!isOpen || !customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/5 shrink-0 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <User className="text-emerald-500" />
            Customer Details
          </h2>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-200 dark:border-white/5 pb-6">
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold text-2xl shrink-0 border border-emerald-500/20">
              {customer.first_name ? customer.first_name.charAt(0).toUpperCase() : customer.email.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {customer.first_name} {customer.last_name}
                {(!customer.first_name && !customer.last_name) && <span className="text-neutral-500 italic text-sm font-normal">No name provided</span>}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 text-[10px] uppercase tracking-widest font-bold border rounded-md ${
                  customer.is_staff ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-transparent text-neutral-400 border-gray-200 dark:border-white/10'
                }`}>
                  {customer.is_staff ? 'Admin' : 'Customer'}
                </span>
                <span className="text-xs text-neutral-500">ID: {String(customer.id).split('-').pop()}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5 flex items-start gap-3">
              <Mail className="text-neutral-500 shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-1">Email Address</p>
                <p className="text-gray-900 dark:text-white text-sm font-medium">{customer.email}</p>
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5 flex items-start gap-3">
              <Phone className="text-neutral-500 shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-1">Phone Number</p>
                <p className="text-gray-900 dark:text-white text-sm font-medium">{customer.phone_number || <span className="text-neutral-600 italic">Not provided</span>}</p>
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5 flex items-start gap-3">
              <Calendar className="text-neutral-500 shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-1">Joined Date</p>
                <p className="text-gray-900 dark:text-white text-sm font-medium">
                  {new Date(customer.created_at || Date.now()).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

          </div>
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-white/5 shrink-0 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30 flex justify-end">
          <button 
            type="button" 
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-white text-black font-bold hover:bg-neutral-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
