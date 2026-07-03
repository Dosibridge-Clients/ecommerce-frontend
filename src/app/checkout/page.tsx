"use client";

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useDosiCartStore } from '@/store/useDosiCartStore';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { backendAPI } from '@/services/backendAPI';
import { useSession } from 'next-auth/react';

const BD_DISTRICTS = [
  "Dhaka City (Inside)",
  "Dhaka District (Outside)",
  "Bagerhat", "Bandarban", "Barguna", "Barisal", "Bhola", "Bogra", "Brahmanbaria", 
  "Chandpur", "Chapai Nawabganj", "Chittagong", "Chuadanga", "Comilla", "Cox's Bazar", 
  "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", 
  "Jamalpur", "Jessore", "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", 
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", 
  "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail", 
  "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna", 
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur", 
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon"
];

export default function CheckoutPage() {
  const { items, getCartTotal, clearCart } = useDosiCartStore();
  const { data: session } = useSession();
  const isAuthenticated = !!session?.user;
  const [mounted, setMounted] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
  });

  useEffect(() => {
    setMounted(true);
    if (session?.user) {
      setFormData(prev => ({
        ...prev,
        fullName: session.user.name || '',
        email: session.user.email || '',
      }));
    }
  }, [session]);

  if (!mounted) return null;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const orderData = {
        orderItems: items.map(item => ({
          product: item.id,
          name: item.title,
          qty: item.quantity,
          price: item.price,
          image: item.image,
        })),
        shippingAddress: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: '0000', // Default or add to form
          country: 'Bangladesh', // Default or add to form
        },
        paymentMethod: 'Cash on Delivery',
        taxPrice: 0,
        shippingPrice: shippingFee,
        totalPrice: totalPrice
      };

      await backendAPI.createOrder(orderData);

      setShowNotification(true);
      clearCart();
      
      // Redirect after 3 seconds
      setTimeout(() => {
        setShowNotification(false);
        router.push('/profile'); // Redirect to profile to see the order
      }, 3000);
    } catch (error) {
      console.error("Order creation failed", error);
      alert("Failed to place order. Please try again.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const shippingFee = formData.city === 'Dhaka City (Inside)' ? 100 : (formData.city ? 150 : 0);
  const totalPrice = getCartTotal() + shippingFee;

  return (
    <main className="min-h-screen bg-[#f5f5f5] flex flex-col relative">
      <Header />
              
      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[1200px] py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 uppercase tracking-wider">Checkout Page</h1>
        {items.length === 0 && !showNotification ? (
          <div className="bg-white rounded p-8 text-center">
            <h2 className="text-xl mb-4">Your cart is empty. Cannot proceed to checkout.</h2>
            <button onClick={() => router.push('/')} className="bg-primary text-white px-6 py-2 rounded">Go Back</button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex flex-col lg:flex-row gap-6">
            
            {/* Delivery Information */}
            <div className="flex-grow space-y-6">
              <div className="bg-white rounded shadow-sm p-6">
                <h2 className="text-lg font-medium text-gray-800 mb-6 border-b pb-2">Delivery Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Full Name</label>
                    <input required type="text" name="fullName" value={formData.fullName} onChange={handleChange} readOnly={isAuthenticated} placeholder="Enter your first and last name" className={`w-full border border-gray-300 rounded px-3 py-2 outline-none text-black placeholder:text-gray-400 focus:border-primary text-sm ${isAuthenticated ? 'bg-gray-100 cursor-not-allowed' : ''}`} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Email Address</label>
                    <input required type="email" name="email" value={formData.email} onChange={handleChange} readOnly={isAuthenticated} placeholder="Enter your email address" className={`w-full border border-gray-300 rounded px-3 py-2 outline-none text-black placeholder:text-gray-400 focus:border-primary text-sm ${isAuthenticated ? 'bg-gray-100 cursor-not-allowed' : ''}`} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Phone Number</label>
                    <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Please enter your phone number" className="w-full border border-gray-300 rounded px-3 py-2 outline-none text-black placeholder:text-gray-400 focus:border-primary text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">City / Region</label>
                    <select required name="city" value={formData.city} onChange={handleChange} className="w-full border text-black border-gray-300 rounded px-3 py-2 outline-none placeholder:text-gray-400 focus:border-primary text-sm bg-white">
                      <option value="" disabled>Select your district</option>
                      {BD_DISTRICTS.map(district => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-gray-600 mb-1">Address</label>
                  <textarea required name="address" value={formData.address} onChange={handleChange} placeholder="House no. / building / street / area" className="w-full text-black border border-gray-300 rounded px-3 py-2 outline-none placeholder:text-gray-400 focus:border-primary text-sm h-24 resize-none"></textarea>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded shadow-sm p-6">
                <h2 className="text-lg font-medium text-gray-800 mb-6 border-b pb-2">Payment Method</h2>
                
                <div className="border border-primary bg-primary/5 rounded p-4 flex items-center gap-3 cursor-pointer">
                  <input type="radio" checked readOnly className="w-4 h-4 accent-primary" />
                  <span className="font-medium text-gray-800">Cash on Delivery</span>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="w-full lg:w-[350px] flex-shrink-0">
              <div className="bg-white rounded shadow-sm p-6">
                <h2 className="text-lg font-medium text-gray-800 mb-4 pb-2 border-b">Order Summary</h2>
                
                <div className="space-y-4 mb-6">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3 text-sm">
                       { }
                      <img src={item.image} alt={item.title} className="w-12 h-12 object-cover border rounded" />
                      <div className="flex flex-col flex-grow">
                        <span className="text-gray-800 line-clamp-1">{item.title}</span>
                        <span className="text-gray-500">Qty: {item.quantity}</span>
                      </div>
                      <span className="font-medium">৳{((item.price || 0) * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-3 text-sm text-gray-600 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>৳{getCartTotal().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping Fee</span>
                    <span>৳{shippingFee}</span>
                  </div>
                </div>
                
                <div className="flex justify-between mb-6 items-end">
                  <span className="font-medium text-gray-800">Total</span>
                  <div className="text-right">
                    <span className="font-semibold text-primary text-xl">৳{totalPrice.toLocaleString()}</span>
                  </div>
                </div>
                
                <button type="submit" className="w-full bg-primary hover:bg-blue-700 text-white py-3 rounded font-medium transition-colors">
                  PLACE ORDER
                </button>
              </div>
            </div>

          </form>
        )}
      </div>

      <Footer />

      {/* Success Notification Overlay */}
      {showNotification && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-sm w-full mx-4 flex flex-col items-center animate-in zoom-in duration-300">
            <CheckCircle2 size={64} className="text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Placed!</h2>
            <p className="text-gray-600 text-center mb-6">Your order has been successfully placed. You will be redirected to the homepage.</p>
            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full animate-[progress_3s_ease-in-out]"></div>
            </div>
          </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}} />
    </main>
  );
}
