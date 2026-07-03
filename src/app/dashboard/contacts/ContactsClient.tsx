"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import { 
  Search, ChevronLeft, ChevronRight, Loader2, Eye, Trash2, 
  Mail, Calendar, Phone, User, MessageSquare, Tag, X, Send, CheckCircle2, AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Contact } from "@/types";

export default function AdminContactsClient() {
  const { status } = useSession();
  const queryClient = useQueryClient();

  // Filters & State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("-created_at");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Fetch contact messages
  const { data: contactsData, isLoading, isError, error } = useQuery({
    queryKey: ['admin-contacts', currentPage, searchQuery, statusFilter, sortBy],
    queryFn: async () => {
      const params: Record<string, any> = {
        page: currentPage,
        page_size: ITEMS_PER_PAGE,
      };
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== "all") params.status = statusFilter;
      if (sortBy) params.ordering = sortBy;
      
      const data = await backendAPI.getContacts(params);
      return data;
    },
    enabled: status === "authenticated",
  });

  const contacts = useMemo(() => contactsData?.results || (Array.isArray(contactsData) ? contactsData : []), [contactsData]);
  const totalItems = contactsData?.count || contacts.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  // Delete contact message mutation
  const deleteMutation = useMutation({
    mutationFn: async (contactId: string | number) => {
      return await backendAPI.deleteContact(contactId);
    },
    onMutate: async (contactId: string | number) => {
      setIsViewModalOpen(false);
      await queryClient.cancelQueries({ queryKey: ['admin-contacts'] });
      queryClient.setQueriesData({ queryKey: ['admin-contacts'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.filter((c: any) => String(c.id) !== String(contactId));
        return old.results ? { ...old, results: newItems, count: Math.max(0, old.count - 1) } : newItems;
      });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      toast.error('Failed to delete message');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      toast.success('Message deleted successfully');
    }
  });

  // Update status mutation (e.g. mark as read)
  const updateStatusMutation = useMutation({
    mutationFn: async ({ contactId, status }: { contactId: string | number; status: Contact['status'] }) => {
      return await backendAPI.updateContactStatus(contactId, status);
    },
    onMutate: async ({ contactId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-contacts'] });
      queryClient.setQueriesData({ queryKey: ['admin-contacts'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.map((c: any) => String(c.id) === String(contactId) ? { ...c, status } : c);
        return old.results ? { ...old, results: newItems } : newItems;
      });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
    }
  });

  // Send reply mutation
  const replyMutation = useMutation({
    mutationFn: async ({ contactId, replyMessage }: { contactId: string | number; replyMessage: string }) => {
      return await backendAPI.replyToContact(contactId, replyMessage);
    },
    onMutate: async ({ contactId, replyMessage }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-contacts'] });
      queryClient.setQueriesData({ queryKey: ['admin-contacts'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.map((c: any) => String(c.id) === String(contactId) ? { ...c, reply_message: replyMessage, status: 'Replied' } : c);
        return old.results ? { ...old, results: newItems } : newItems;
      });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
    }
  });

  // View & Reply Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingContact, setViewingContact] = useState<Contact | null>(null);
  const [replyText, setReplyText] = useState("");
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);

  // Sync viewingContact details in modal when query cache updates
  useEffect(() => {
    if (viewingContact && contacts) {
      const updated = contacts.find((c: Contact) => c.id === viewingContact.id);
      if (updated) setViewingContact(updated);
    }
  }, [contacts, viewingContact]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  const openViewModal = (contact: Contact) => {
    setViewingContact(contact);
    setReplyText("");
    setIsViewModalOpen(true);

    // Auto mark as Read if status is 'New'
    if (contact.status === 'New') {
      updateStatusMutation.mutate({ contactId: contact.id, status: 'Read' });
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingContact || !replyText.trim()) return;

    replyMutation.mutate({
      contactId: viewingContact.id,
      replyMessage: replyText.trim()
    }, {
      onSuccess: () => {
        setReplyText("");
      }
    });
  };

  const getStatusBadgeStyle = (status: Contact['status']) => {
    switch (status) {
      case 'New':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Read':
        return 'bg-neutral-500/10 text-gray-500 dark:text-neutral-400 border-neutral-500/20';
      case 'Replied':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Closed':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-neutral-500/10 text-gray-500 dark:text-neutral-400 border-neutral-500/20';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900 dark:text-white">Contact Messages</h1>
          <p className="text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">Read, reply to, and manage customer inquiries</p>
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
              placeholder="Search by name, email, subject, or message..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-neutral-500"
            />
          </div>
          
          {/* Status Filter */}
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
          >
            <option value="all">All Status</option>
            <option value="New">New</option>
            <option value="Read">Read</option>
            <option value="Replied">Replied</option>
            <option value="Closed">Closed</option>
          </select>

          {/* Sorting */}
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white sm:ml-auto"
          >
            <option value="-created_at">Sort: Newest First</option>
            <option value="created_at">Sort: Oldest First</option>
            <option value="status">Sort: Status</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-[#111] shadow-2xl border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto relative min-h-[300px]">

          {isError && (
            <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-[#111]/50 z-10 backdrop-blur-sm">
              <p className="text-rose-500 font-bold text-center">
                Error loading messages.<br/>
                <span className="text-xs font-normal opacity-80">{error?.message}</span>
              </p>
            </div>
          )}

          <table className="w-full text-sm text-left">
            <thead className="text-[10px] uppercase tracking-widest bg-gray-50 dark:bg-[#141414]/50 text-neutral-500 border-b border-gray-200 dark:border-white/5">
              <tr>
                <th className="px-6 py-5 font-semibold w-[25%]">Customer</th>
                <th className="px-6 py-5 font-semibold w-[40%]">Subject & Message</th>
                <th className="px-6 py-5 font-semibold">Status</th>
                <th className="px-6 py-5 font-semibold">Received On</th>
                <th className="px-6 py-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/5 text-gray-600 dark:text-neutral-300">
              {contacts && contacts.map((contact: Contact) => (
                <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  
                  {/* Customer Info (Combined) */}
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-gray-900 dark:text-white text-[13px]">{contact.name}</span>
                      <div className="flex flex-col gap-0.5 text-xs text-gray-500 dark:text-neutral-400">
                        <span className="truncate flex items-center gap-1.5"><Mail size={12}/> {contact.email}</span>
                        {contact.phone && <span className="flex items-center gap-1.5"><Phone size={12}/> {contact.phone}</span>}
                      </div>
                    </div>
                  </td>

                  {/* Subject & Message (Combined) */}
                  <td className="px-6 py-5 max-w-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-gray-900 dark:text-white text-[13px] truncate">{contact.subject}</span>
                      <span className="text-gray-500 dark:text-neutral-400 text-xs truncate opacity-80">{contact.message}</span>
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-widest font-bold border rounded-md ${getStatusBadgeStyle(contact.status)}`}>
                      {contact.status}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-5 text-gray-500 dark:text-neutral-400 text-xs">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-neutral-600" />
                      {new Date(contact.created_at).toLocaleDateString(undefined, {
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
                        onClick={() => openViewModal(contact)}
                        className="h-8 w-8 rounded-md bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-200 dark:bg-white/10 flex items-center justify-center transition-colors"
                        title="View details & Reply"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setContactToDelete(contact);
                        }}
                        disabled={deleteMutation.isPending}
                        className="h-8 w-8 rounded-md bg-rose-500/10 text-rose-500 hover:text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-colors disabled:opacity-50"
                        title="Delete Message"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && (!contacts || contacts.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Mail size={28} className="text-neutral-700" />
                      <p className="text-base font-medium text-gray-500 dark:text-neutral-400">No contact messages found.</p>
                      <p className="text-xs">Try adjusting your search query or status filter.</p>
                    </div>
                  </td>
                </tr>
              )}
              {isLoading && (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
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

      {/* Read Details & Reply Modal */}
      {isViewModalOpen && viewingContact && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-[#141414]/30 shrink-0">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Mail className="text-emerald-500" size={20} />
                Message details - {viewingContact.id}
              </h2>
              <button 
                onClick={() => setIsViewModalOpen(false)}
                className="text-neutral-500 hover:text-gray-900 dark:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              
              {/* Sender Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400">
                    <User size={14} className="text-neutral-500" />
                    <span>Customer Name</span>
                  </div>
                  <div className="text-gray-900 dark:text-white font-bold">{viewingContact.name}</div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400">
                    <Phone size={14} className="text-neutral-500" />
                    <span>Phone Number</span>
                  </div>
                  <div className="text-gray-900 dark:text-white font-semibold">
                    {viewingContact.phone || <span className="text-neutral-600 italic">None provided</span>}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400">
                    <Mail size={14} className="text-neutral-500" />
                    <span>Email Address</span>
                  </div>
                  <div className="text-gray-900 dark:text-white font-semibold">{viewingContact.email}</div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400">
                    <Calendar size={14} className="text-neutral-500" />
                    <span>Submitted On</span>
                  </div>
                  <div className="text-gray-900 dark:text-white font-semibold">
                    {new Date(viewingContact.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>

              {/* Status and Subject Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400">
                    <Tag size={14} className="text-neutral-500" />
                    <span>Status</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] uppercase tracking-widest font-bold border rounded-md ${getStatusBadgeStyle(viewingContact.status)}`}>
                      {viewingContact.status}
                    </span>
                    
                    {/* Status Changer options */}
                    {viewingContact.status !== 'Replied' && (
                      <select
                        value={viewingContact.status}
                        onChange={(e) => updateStatusMutation.mutate({ 
                          contactId: viewingContact.id, 
                          status: e.target.value as Contact['status'] 
                        })}
                        className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-[10px] uppercase font-bold rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white"
                      >
                        <option value="New">New</option>
                        <option value="Read">Read</option>
                        <option value="Closed">Closed</option>
                      </select>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400">
                    <MessageSquare size={14} className="text-neutral-500" />
                    <span>Subject</span>
                  </div>
                  <div className="text-gray-900 dark:text-white font-bold">{viewingContact.subject}</div>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-1.5">
                <div className="text-xs text-gray-500 dark:text-neutral-400 font-semibold">Customer Message</div>
                <div className="bg-gray-100 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/5 text-neutral-200 text-sm leading-relaxed whitespace-pre-wrap">
                  {viewingContact.message}
                </div>
              </div>

              {/* Saved Reply Content */}
              {viewingContact.reply_message && (
                <div className="space-y-1.5 bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-xs text-emerald-500 font-bold uppercase tracking-wider">
                    <CheckCircle2 size={14} />
                    <span>Our Reply Sent</span>
                  </div>
                  <div className="text-gray-600 dark:text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap mt-1">
                    {viewingContact.reply_message}
                  </div>
                </div>
              )}

              {/* Quick Reply Form */}
              {!viewingContact.reply_message && viewingContact.status !== 'Closed' && (
                <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t border-gray-200 dark:border-white/5">
                  <label htmlFor="reply-input" className="block text-xs text-gray-500 dark:text-neutral-400 font-semibold">
                    Send Reply Email
                  </label>
                  <textarea
                    id="reply-input"
                    rows={4}
                    placeholder="Type your reply message to the customer here..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    required
                    className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full p-3 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-neutral-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={replyMutation.isPending || !replyText.trim()}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black px-4 py-2 rounded-xl font-bold text-xs transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                    >
                      {replyMutation.isPending ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={14} />
                          Send Reply
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-[#141414]/30 shrink-0">
              <div>
                <button 
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this message?")) {
                      deleteMutation.mutate(viewingContact.id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 px-4 py-2 rounded-xl font-bold text-xs transition-colors border border-rose-500/20 disabled:opacity-50"
                >
                  Delete Message
                </button>
              </div>
              <div className="flex items-center gap-2">
                {viewingContact.status !== 'Closed' ? (
                  <button 
                    onClick={() => updateStatusMutation.mutate({ contactId: viewingContact.id, status: 'Closed' })}
                    className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 hover:bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-neutral-300 px-4 py-2 rounded-xl font-bold text-xs transition-colors"
                  >
                    Close Message Status
                  </button>
                ) : (
                  <button 
                    onClick={() => updateStatusMutation.mutate({ contactId: viewingContact.id, status: 'Read' })}
                    className="bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-500 px-4 py-2 rounded-xl font-bold text-xs transition-colors"
                  >
                    Reopen Message
                  </button>
                )}
                <button 
                  onClick={() => setIsViewModalOpen(false)}
                  className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-white px-4 py-2 rounded-xl font-bold text-xs transition-colors"
                >
                  Done
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {contactToDelete && (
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
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Message?</h2>
                <p className="text-sm text-gray-500 dark:text-neutral-400 mb-6">
                  Are you sure you want to delete the message from <span className="font-bold text-gray-900 dark:text-white">"{contactToDelete.name}"</span>? This action cannot be undone.
                </p>
                
                <div className="flex w-full gap-3">
                  <button 
                    onClick={() => setContactToDelete(null)}
                    className="flex-1 bg-gray-50 dark:bg-[#141414] hover:bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      deleteMutation.mutate(contactToDelete.id);
                      setContactToDelete(null);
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
