"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2, Save, Trash2, AlertCircle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from '@/services/backendAPI';
import { User } from '@/types';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer?: User | null; // If provided, edit mode
}

export function CustomerFormModal({ isOpen, onClose, customer }: CustomerFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = !!customer;

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    is_staff: false,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (customer) {
      setFormData({
        first_name: customer.first_name || "",
        last_name: customer.last_name || "",
        email: customer.email || "",
        phone_number: customer.phone_number || "",
        is_staff: customer.is_staff || false,
      });
    } else {
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        is_staff: false,
      });
    }
    setIsDeleting(false);
  }, [customer, isOpen]);

  const mutation = useMutation({
    mutationFn: async (vars: { isEdit: boolean, id?: string | number, data: typeof formData }) => {
      if (vars.isEdit) {
        return await backendAPI.updateCustomer(vars.id!, vars.data);
      } else {
        return await backendAPI.createCustomer(vars.data);
      }
    },
    onMutate: async (vars) => {
      onClose();
      await queryClient.cancelQueries({ queryKey: ['admin-customers'] });
      const previousCustomers = queryClient.getQueryData(['admin-customers']);
      
      queryClient.setQueryData(['admin-customers'], (old: any) => {
        if (!old) return old;
        if (vars.isEdit) {
          return old.map((c: any) => c.id === vars.id ? { ...c, ...vars.data } : c);
        } else {
          const newCustomer = {
            id: Math.random(),
            first_name: vars.data.first_name,
            last_name: vars.data.last_name || '',
            email: vars.data.email,
            phone_number: vars.data.phone_number || '',
            is_staff: vars.data.is_staff || false,
            date_joined: new Date().toISOString()
          };
          return [newCustomer, ...old];
        }
      });
      return { previousCustomers };
    },
    onError: (err: any, newData: any, context: any) => {
      if (context?.previousCustomers) {
        queryClient.setQueryData(['admin-customers'], context.previousCustomers);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string | number) => {
      return await backendAPI.deleteCustomer(id);
    },
    onMutate: async (id: string | number) => {
      onClose();
      await queryClient.cancelQueries({ queryKey: ['admin-customers'] });
      const previousCustomers = queryClient.getQueryData(['admin-customers']);
      
      queryClient.setQueryData(['admin-customers'], (old: any) => {
        if (!old) return old;
        return old.filter((c: any) => c.id !== id);
      });
      return { previousCustomers };
    },
    onError: (err: any, variables: any, context: any) => {
      if (context?.previousCustomers) {
        queryClient.setQueryData(['admin-customers'], context.previousCustomers);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/5 shrink-0 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isEditing ? "Manage Customer" : "Add New Customer"}
          </h2>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {!isDeleting ? (
          <>
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">First Name *</label>
                  <input 
                    type="text" 
                    value={formData.first_name}
                    onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                    className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-xl p-3 text-gray-900 dark:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                    placeholder="John"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Last Name</label>
                  <input 
                    type="text" 
                    value={formData.last_name}
                    onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                    className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-xl p-3 text-gray-900 dark:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Email Address *</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-xl p-3 text-gray-900 dark:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="john@example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Phone Number</label>
                <input 
                  type="tel" 
                  value={formData.phone_number}
                  onChange={e => setFormData({ ...formData, phone_number: e.target.value })}
                  className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-xl p-3 text-gray-900 dark:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="+1-555-0123"
                />
              </div>

      
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-white/5 shrink-0 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30 flex justify-between gap-3 items-center">
              {isEditing ? (
                <button 
                  type="button" 
                  onClick={() => setIsDeleting(true)}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 font-bold transition-colors flex items-center gap-2"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              ) : (
                <div />
              )}
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  disabled={mutation.isPending || !formData.first_name.trim() || !formData.email.trim()}
                  onClick={() => mutation.mutate({ isEdit: isEditing, id: customer?.id, data: formData })}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
                >
                  {mutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  {isEditing ? "Save Changes" : "Add Customer"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 space-y-6">
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex gap-3 text-rose-500">
              <AlertCircle className="h-6 w-6 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-base">Delete Customer?</h4>
                <p className="text-sm mt-1 text-rose-500/80">
                  Are you sure you want to delete the customer "{customer?.first_name} {customer?.last_name}"? This will permanently remove their account. This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                onClick={() => setIsDeleting(false)}
                className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={() => deleteMutation.mutate(customer!.id)}
                disabled={deleteMutation.isPending}
                className="px-6 py-2.5 rounded-xl bg-rose-600 text-gray-900 dark:text-white font-bold hover:bg-rose-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {deleteMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                Yes, delete it
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
