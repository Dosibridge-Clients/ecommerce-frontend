"use client";

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { backendAPI } from '@/services/backendAPI';
import { LogOut, Package, User, Clock, CheckCircle2, Truck, XCircle, Trash2, Eye, EyeOff, Shield, Phone, ChevronLeft, ChevronRight, Loader2, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

import { Order, OrderItem } from '@/types';

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState<'orders' | 'account'>('orders');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    displayName: '',
    email: '',
    phoneNumber: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchOrders();
      fetchProfile();
    }
  }, [status, router]);

  async function fetchProfile() {
    try {
      const profile = await backendAPI.getProfile();
      setFormData(prev => ({
        ...prev,
        firstName: profile.first_name || '',
        lastName: profile.last_name || '',
        displayName: profile.username || profile.first_name || '',
        email: profile.email || '',
        phoneNumber: profile.phone_number || '',
      }));
    } catch (error) {
      console.error("Failed to fetch profile", error);
    }
  }

  async function fetchOrders() {
    try {
      const data: any = await backendAPI.getMyOrders();
      const userOrders = Array.isArray(data) ? data : (data?.results || data?.value || []);
      setOrders(userOrders);
    } catch (error) {
      console.error("Failed to fetch orders", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteOrder = async (orderId: string | number) => {
    if (confirm('Are you sure you want to cancel this order?')) {
      try {
        await backendAPI.deleteOrder(orderId);
        setOrders(orders.filter(o => o.id !== orderId));
      } catch (error) {
        console.error("Failed to cancel order", error);
      }
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    
    // Check password logic
    const isUpdatingPassword = formData.currentPassword || formData.newPassword || formData.confirmPassword;
    if (isUpdatingPassword) {
      if (!formData.currentPassword) {
        setSaveMessage({ type: 'error', text: "Current password is required to set a new password." });
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setSaveMessage({ type: 'error', text: "New passwords do not match." });
        return;
      }
    }
    
    setIsSaving(true);
    try {
      // 1. Update Profile (Name & Phone)
      const updatePayload: Record<string, string> = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone_number: formData.phoneNumber,
      };
      await backendAPI.updateProfile(updatePayload);

      // 2. Update Password if provided
      if (isUpdatingPassword) {
        await backendAPI.changePassword({
          old_password: formData.currentPassword,
          new_password: formData.newPassword
        });
      }

      setSaveMessage({ type: 'success', text: "Account details saved successfully!" });
      
      // Update NextAuth Session if needed
      if (update) {
        await update({
          name: `${formData.firstName} ${formData.lastName}`,
          first_name: formData.firstName,
          last_name: formData.lastName,
        });
      }
      
      // Clear password fields on success
      setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error: any) {
      console.error("Failed to update account", error);
      let errMsg = "An error occurred while saving.";
      
      if (error?.response?.data) {
        const data = error.response.data;
        if (data.old_password) errMsg = data.old_password[0];
        else if (data.new_password) errMsg = data.new_password[0];
        else if (data.detail) errMsg = data.detail;
        else if (typeof data === 'object') {
          // just pick the first key's error
          const key = Object.keys(data)[0];
          if (Array.isArray(data[key])) errMsg = data[key][0];
        }
      }
      
      setSaveMessage({ type: 'error', text: errMsg });
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'text-emerald-500 bg-emerald-50';
      case 'shipped': return 'text-blue-500 bg-blue-50';
      case 'cancelled': return 'text-red-500 bg-red-50';
      case 'processing': return 'text-amber-500 bg-amber-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return <CheckCircle2 size={16} />;
      case 'shipped': return <Truck size={16} />;
      case 'cancelled': return <XCircle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  if (status === 'loading' || (loading && status === 'authenticated')) {
    return (
      <main className="min-h-screen bg-white flex flex-col font-sans">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
        <Footer />
      </main>
    );
  }

  if (!session?.user) {
    if (status === 'unauthenticated') return null;
    return (
      <main className="min-h-screen bg-white flex flex-col font-sans">
        <Header />
        <div className="flex-grow flex items-center justify-center text-gray-500">
          Failed to load user data. Please try logging in again.
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] flex flex-col font-sans text-gray-900 selection:bg-black selection:text-white">
      <Header />
      
      <div className="flex-grow container mx-auto px-4 md:px-8 max-w-320 py-12">
        <h1 className="text-3xl font-bold mb-8">My Account</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="w-full lg:w-1/3 xl:w-1/4 flex-shrink-0">
            <div className="bg-white rounded-3xl border border-gray-100/50 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sticky top-28 backdrop-blur-xl">
              
              {/* User Snapshot */}
              <div className="flex flex-col items-center text-center mb-8 pb-8 border-b border-gray-100/80">
                <div className="relative mb-5 group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#4375F1] to-purple-400 rounded-full blur-md opacity-30 group-hover:opacity-60 transition-opacity duration-500"></div>
                  <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-sm border-4 border-white relative z-10">
                    <img 
                      src={session.user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.firstName || 'User')}&background=random&size=256`} 
                      alt="Profile" 
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                    {formData.firstName || 'User'} {formData.lastName || ''}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1 font-medium bg-gray-50 inline-block px-3 py-1 rounded-full">{session.user.email}</p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-col gap-2 mb-8">
                <button 
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-4 px-6 py-4 text-sm font-bold rounded-2xl transition-all duration-300 ${
                    activeTab === 'orders' 
                      ? 'bg-[#4375F1]/10 text-[#4375F1] shadow-sm' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Package size={22} className={activeTab === 'orders' ? 'text-[#4375F1]' : 'text-gray-400'} />
                  My Orders
                </button>
                <button 
                  onClick={() => setActiveTab('account')}
                  className={`w-full flex items-center gap-4 px-6 py-4 text-sm font-bold rounded-2xl transition-all duration-300 ${
                    activeTab === 'account' 
                      ? 'bg-[#4375F1]/10 text-[#4375F1] shadow-sm' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <User size={22} className={activeTab === 'account' ? 'text-[#4375F1]' : 'text-gray-400'} />
                  Account Details
                </button>
              </div>

              <button 
                disabled={isLoggingOut}
                onClick={async () => {
                  setIsLoggingOut(true);
                  await signOut({ callbackUrl: '/' });
                }}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 text-sm font-bold text-red-500 hover:text-red-600 bg-red-50/50 hover:bg-red-50 rounded-2xl transition-all duration-300 disabled:opacity-50 group"
              >
                {isLoggingOut ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                )}
                {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="w-full lg:w-2/3 xl:w-3/4">
            <AnimatePresence mode="wait">
              
              {/* ORDER HISTORY TAB */}
              {activeTab === 'orders' && (
                <motion.div 
                  key="orders"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {orders.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                      <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                        <Package size={40} />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">No orders found</h3>
                      <p className="text-gray-500 mb-8 max-w-md mx-auto text-sm leading-relaxed">You haven't placed any orders yet. Start exploring our collections and discover something amazing.</p>
                      <Link href="/products" className="inline-block bg-[#4375F1] hover:bg-[#3461D6] text-white font-bold px-8 py-3.5 rounded-xl text-sm transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {orders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE).map((order) => (
                        <div key={order.id} className="bg-white rounded-3xl border border-gray-100/50 overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
                          
                          {/* Order Header */}
                          <div className="p-6 md:p-8 border-b border-gray-100 bg-white flex flex-col sm:flex-row justify-between gap-5 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#4375F1] to-purple-500 opacity-80"></div>
                            <div className="relative z-10 flex flex-col gap-2 pl-4">
                              <div className="flex items-center gap-3">
                                <span className="font-black text-2xl text-gray-900 tracking-tight">Order #{String(order.id).slice(0,8).padStart(4, '0')}</span>
                              </div>
                              <p className="text-sm text-gray-500 font-medium flex items-center gap-2">
                                <Clock size={14} className="text-gray-400" />
                                Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                              </p>
                            </div>
                            
                            <div className="relative z-10 flex flex-col items-start sm:items-end gap-3">
                              <div className="flex items-center gap-2">
                                <span className={`text-[11px] font-bold px-4 py-2 rounded-full flex items-center gap-1.5 uppercase tracking-wider ${getStatusColor(order.status)}`}>
                                  {getStatusIcon(order.status)}
                                  {order.status}
                                </span>
                              </div>
                              <div className="text-left sm:text-right">
                                <p className="text-3xl font-black text-gray-900 tracking-tight">৳{Number(order.total_price).toLocaleString()}</p>
                                {order.status === 'pending' && (
                                  <button 
                                    onClick={() => handleDeleteOrder(order.id)}
                                    className="text-red-500 hover:text-red-600 text-xs font-bold transition-colors mt-2 hover:underline"
                                  >
                                    Cancel Order
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Shipping Information for Profile */}
                          {order.shipping_address && (
                            <div className="px-6 md:px-8 py-6 border-b border-gray-100 bg-gray-50/30">
                              <div className="flex items-center gap-2 mb-4">
                                <Truck size={16} className="text-gray-400" />
                                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest">Shipping Details</h4>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                                <div className="space-y-2">
                                  <p className="text-gray-900 font-bold text-sm">{order.shipping_address.full_name}</p>
                                  <p className="text-gray-500 text-sm flex items-center gap-2 mt-1"><User size={14} className="text-gray-400"/> {order.shipping_address.email}</p>
                                  {order.shipping_address.phone && <p className="text-gray-500 text-sm flex items-center gap-2"><Phone size={14} className="text-gray-400"/> {order.shipping_address.phone}</p>}
                                </div>
                                <div className="space-y-2">
                                  <p className="text-gray-500 text-sm leading-relaxed">
                                    {order.shipping_address.address}<br />
                                    {order.shipping_address.city} {order.shipping_address.postal_code !== '0000' ? order.shipping_address.postal_code : ''}<br />
                                    {order.shipping_address.country}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Order Items */}
                          <div className="p-6 md:p-8">
                            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-5">Order Items</h4>
                            <div className="grid grid-cols-1 gap-5">
                              {(order.items || order.order_items || []).map((item: OrderItem, idx: number) => (
                                <div key={item.id || idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 rounded-2xl border border-gray-100 bg-white hover:border-blue-100 hover:shadow-md transition-all duration-300 group">
                                  {/* Item Image */}
                                  <div className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                                    <img 
                                      src={item.image_url || item.image || item.product_image || `https://picsum.photos/seed/${item.id || idx}/150/150`} 
                                      alt={item.name || item.product_name || 'Product'} 
                                      className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-500" 
                                    />
                                  </div>
                                  
                                  {/* Item Details */}
                                  <div className="flex-grow min-w-0 flex flex-col justify-center">
                                    <h4 className="font-bold text-gray-900 text-lg line-clamp-2 mb-2">
                                      {item.name || item.product_name}
                                    </h4>
                                    <div className="flex items-center gap-3">
                                      <span className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1 rounded-lg">Qty: {item.quantity}</span>
                                      <span className="text-gray-400 text-xs font-medium">৳{Number(item.price || item.unit_price).toLocaleString()} each</span>
                                    </div>
                                  </div>
                                  
                                  {/* Item Price */}
                                  <div className="sm:text-right flex-shrink-0 mt-3 sm:mt-0 w-full sm:w-auto flex justify-between sm:block border-t sm:border-0 border-gray-100 pt-4 sm:pt-0">
                                    <span className="text-xs text-gray-400 font-semibold sm:hidden uppercase tracking-widest">Total</span>
                                    <p className="font-black text-[#4375F1] text-xl">
                                      ৳{Number((item.price || item.unit_price || 0) * item.quantity).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Pagination Controls */}
                      {Math.ceil(orders.length / ITEMS_PER_PAGE) > 1 && (
                        <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 p-5 shadow-sm mt-8">
                          <p className="text-sm text-gray-500 font-medium">
                            Showing <span className="font-bold text-gray-900">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="font-bold text-gray-900">{Math.min(currentPage * ITEMS_PER_PAGE, orders.length)}</span> of <span className="font-bold text-gray-900">{orders.length}</span> orders
                          </p>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                              disabled={currentPage === 1}
                              className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-[#4375F1] hover:border-[#4375F1] hover:bg-blue-50 disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:bg-transparent disabled:hover:text-gray-600 disabled:cursor-not-allowed transition-all shadow-sm"
                            >
                              <ChevronLeft size={18} />
                            </button>
                            <span className="text-sm font-bold text-gray-900 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100">
                              {currentPage} / {Math.ceil(orders.length / ITEMS_PER_PAGE)}
                            </span>
                            <button 
                              onClick={() => setCurrentPage(p => Math.min(Math.ceil(orders.length / ITEMS_PER_PAGE), p + 1))}
                              disabled={currentPage === Math.ceil(orders.length / ITEMS_PER_PAGE)}
                              className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-[#4375F1] hover:border-[#4375F1] hover:bg-blue-50 disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:bg-transparent disabled:hover:text-gray-600 disabled:cursor-not-allowed transition-all shadow-sm"
                            >
                              <ChevronRight size={18} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ACCOUNT TAB */}
              {activeTab === 'account' && (
                <motion.div 
                  key="account"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-gray-100/50"
                >
                  {/* Header Banner */}
                  <div className="h-40 w-full bg-[linear-gradient(to_right,theme(colors.blue.400),theme(colors.purple.400),theme(colors.pink.400))] relative">
                    <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
                  </div>
                  
                  <div className="px-8 pb-10">
                    {/* Profile Header Info */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end -mt-16 mb-10 gap-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                        <div className="w-32 h-32 rounded-3xl border-4 border-white overflow-hidden bg-white shadow-lg relative z-10 p-1">
                          <img 
                              src={session.user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.firstName || 'User')}&background=random&size=256`} 
                              alt="Profile" 
                              className="w-full h-full object-cover rounded-2xl"
                            />
                        </div>
                        <div className="mt-4 sm:mt-0 relative z-10 pb-2">
                          <h2 className="text-3xl font-black text-gray-900 tracking-tight">{formData.firstName || 'User'} {formData.lastName || ''}</h2>
                          <p className="text-sm font-medium text-gray-500 mt-1 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            {session.user.email}
                          </p>
                        </div>
                      </div>
                      <button className="bg-white border border-gray-200 hover:border-[#4375F1] hover:text-[#4375F1] hover:bg-blue-50 text-gray-700 px-8 py-2.5 rounded-xl text-sm font-bold transition-all mt-4 sm:mt-0 shadow-sm relative z-10 flex items-center gap-2">
                        Edit Profile
                      </button>
                    </div>

                    {/* Form Grid */}
                    <form onSubmit={handleSaveAccount} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Full Name</label>
                          <input 
                            type="text" 
                            value={formData.firstName}
                            onChange={e => setFormData({...formData, firstName: e.target.value})}
                            placeholder="Your First Name"
                            className="w-full px-5 py-3.5 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:border-[#4375F1] focus:ring-4 focus:ring-[#4375F1]/10 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 font-medium shadow-sm"
                          />
                        </div>
                        
                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Nick Name</label>
                          <input 
                            type="text" 
                            value={formData.displayName}
                            onChange={e => setFormData({...formData, displayName: e.target.value})}
                            placeholder="Your Nick Name"
                            className="w-full px-5 py-3.5 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:border-[#4375F1] focus:ring-4 focus:ring-[#4375F1]/10 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 font-medium shadow-sm"
                          />
                        </div>

                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Gender</label>
                          <div className="relative group">
                            <select className="w-full px-5 py-3.5 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:border-[#4375F1] focus:ring-4 focus:ring-[#4375F1]/10 outline-none transition-all text-sm text-gray-900 appearance-none cursor-pointer font-medium shadow-sm">
                              <option>Your First Name</option>
                              <option>Male</option>
                              <option>Female</option>
                              <option>Other</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-5 pointer-events-none text-gray-400 group-hover:text-[#4375F1] transition-colors">
                              <ChevronDown size={18} />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Country</label>
                          <div className="relative group">
                            <select className="w-full px-5 py-3.5 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:border-[#4375F1] focus:ring-4 focus:ring-[#4375F1]/10 outline-none transition-all text-sm text-gray-900 appearance-none cursor-pointer font-medium shadow-sm">
                              <option>Your First Name</option>
                              <option>United States</option>
                              <option>United Kingdom</option>
                              <option>Bangladesh</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-5 pointer-events-none text-gray-400 group-hover:text-[#4375F1] transition-colors">
                              <ChevronDown size={18} />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Language</label>
                          <div className="relative group">
                            <select className="w-full px-5 py-3.5 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:border-[#4375F1] focus:ring-4 focus:ring-[#4375F1]/10 outline-none transition-all text-sm text-gray-900 appearance-none cursor-pointer font-medium shadow-sm">
                              <option>Your First Name</option>
                              <option>English</option>
                              <option>Spanish</option>
                              <option>Bengali</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-5 pointer-events-none text-gray-400 group-hover:text-[#4375F1] transition-colors">
                              <ChevronDown size={18} />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Time Zone</label>
                          <div className="relative group">
                            <select className="w-full px-5 py-3.5 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:border-[#4375F1] focus:ring-4 focus:ring-[#4375F1]/10 outline-none transition-all text-sm text-gray-900 appearance-none cursor-pointer font-medium shadow-sm">
                              <option>Your First Name</option>
                              <option>(GMT-05:00) Eastern Time</option>
                              <option>(GMT-08:00) Pacific Time</option>
                              <option>(GMT+06:00) Dhaka</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-5 pointer-events-none text-gray-400 group-hover:text-[#4375F1] transition-colors">
                              <ChevronDown size={18} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Email Address Section */}
                      <div className="mt-10 pt-8 border-t border-gray-100">
                        <h3 className="text-sm font-bold text-gray-900 mb-6 uppercase tracking-wider">My Email Addresses</h3>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 p-4 rounded-2xl border border-gray-100 hover:border-blue-100 hover:bg-blue-50/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#EEF2FC] flex items-center justify-center flex-shrink-0 text-[#4375F1]">
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">{session.user.email || 'alexarawles@gmail.com'}</p>
                              <p className="text-xs text-gray-400 mt-1 font-medium">Added 1 month ago</p>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full shrink-0">Primary</span>
                        </div>
                        <button type="button" className="text-[#4375F1] bg-[#EEF2FC] hover:bg-[#e0e8f9] px-6 py-3 rounded-xl text-xs font-bold transition-colors shadow-sm">
                          + Add Another Email
                        </button>
                      </div>
                      
                      {/* Save Button */}
                      <div className="flex justify-end pt-8 border-t border-gray-100 mt-8">
                        <button 
                          type="submit" 
                          disabled={isSaving} 
                          className="bg-[#4375F1] hover:bg-[#3461D6] text-white px-10 py-4 rounded-xl text-sm font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                        >
                          {isSaving ? "Saving Changes..." : "Save Profile Information"}
                        </button>
                      </div>

                       {/* Save Notifications */}
                       <AnimatePresence>
                        {saveMessage && (
                          <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="mt-6"
                          >
                            <div className={`p-5 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-sm ${
                              saveMessage.type === "success" 
                                ? "bg-green-50 text-green-700 border border-green-200" 
                                : "bg-red-50 text-red-700 border border-red-200"
                            }`}>
                              {saveMessage.type === "success" ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                              {saveMessage.text}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </form>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

        </div>
      </div>

      <Footer />
    </main>
  );
}
