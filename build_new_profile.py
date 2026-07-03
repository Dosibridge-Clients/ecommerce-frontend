
import os

filepath = r"d:\E-commerce\Ecommerce_Frontend\src\app\dashboard\profile\ProfileClient.tsx"

content = """
"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Pencil, Check, Camera } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminProfileClient() {
  const { data: session, update } = useSession();
  const [isSaving, setIsSaving] = useState(false);
  
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "(+62) 821 2554-5846",
    dob: "12-10-1990",
    role: "Admin",
    country: "United Kingdom",
    city: "Leeds, East London",
    postalCode: "ERT 1254"
  });

  useEffect(() => {
    if (session?.user) {
      setFormData(prev => ({
        ...prev,
        firstName: (session.user as { first_name?: string }).first_name || "Natashia",
        lastName: (session.user as { last_name?: string }).last_name || "Khaleira",
        email: session.user.email || "info@binary-fusion.com",
      }));
    }
  }, [session]);

  const handleSavePersonal = async () => {
    setIsSaving(true);
    try {
      const updatePayload: Record<string, string> = {
        first_name: formData.firstName,
        last_name: formData.lastName,
      };

      const { default: api } = await import("@/services/api");
      await api.patch("/users/profile/", updatePayload);
      
      if (update) {
        await update({
          name: `${formData.firstName} ${formData.lastName}`,
          first_name: formData.firstName,
          last_name: formData.lastName,
        });
      }
      setIsEditingPersonal(false);
    } catch (error) {
      console.error("Failed to update", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 pb-12 pt-6 font-sans">
      <h1 className="text-xl font-bold text-[#0A4A33] dark:text-emerald-500 mb-6">My Profile</h1>

      <div className="space-y-6">
        
        {/* Profile Header Card */}
        <div className="bg-white dark:bg-[#111] border border-gray-100 dark:border-white/5 rounded-2xl p-6 flex items-center gap-6 shadow-sm">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-transparent relative bg-yellow-400 shrink-0">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(formData.firstName)}&background=eab308&color=fff&size=200`} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            </div>
            <button className="absolute bottom-0 right-0 bg-white dark:bg-[#141414] p-1.5 rounded-full border border-gray-200 dark:border-white/10 shadow-sm text-[#0A4A33] dark:text-emerald-500 hover:bg-gray-50 transition-colors">
              <Camera size={14} />
            </button>
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0A4A33] dark:text-emerald-500">{formData.firstName} {formData.lastName}</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{formData.role}</p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-0.5">{formData.city.split(",")[0]}, {formData.country}</p>
          </div>
        </div>

        {/* Personal Information Card */}
        <div className="bg-white dark:bg-[#111] border border-gray-100 dark:border-white/5 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-8 py-5 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-lg font-bold text-[#0A4A33] dark:text-emerald-500">Personal Information</h3>
            {!isEditingPersonal ? (
              <button 
                onClick={() => setIsEditingPersonal(true)}
                className="flex items-center gap-2 bg-[#F58220] hover:bg-[#e07519] text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Edit <Pencil size={14} />
              </button>
            ) : (
              <button 
                onClick={handleSavePersonal}
                disabled={isSaving}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save"} <Check size={14} />
              </button>
            )}
          </div>
          
          <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-y-8 gap-x-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">First Name</p>
              {isEditingPersonal ? (
                <input 
                  type="text" 
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.firstName}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Last Name</p>
              {isEditingPersonal ? (
                <input 
                  type="text" 
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.lastName}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Date of Birth</p>
              {isEditingPersonal ? (
                <input 
                  type="text" 
                  value={formData.dob}
                  onChange={(e) => setFormData({...formData, dob: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.dob}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Email Address</p>
              {isEditingPersonal ? (
                <input 
                  type="email" 
                  value={formData.email}
                  disabled
                  className="w-full bg-gray-100 dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-500 cursor-not-allowed"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.email}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Phone Number</p>
              {isEditingPersonal ? (
                <input 
                  type="text" 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.phone}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">User Role</p>
              {isEditingPersonal ? (
                <input 
                  type="text" 
                  value={formData.role}
                  disabled
                  className="w-full bg-gray-100 dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-500 cursor-not-allowed"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.role}</p>
              )}
            </div>
          </div>
        </div>

        {/* Address Card */}
        <div className="bg-white dark:bg-[#111] border border-gray-100 dark:border-white/5 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-8 py-5 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-lg font-bold text-[#0A4A33] dark:text-emerald-500">Address</h3>
            {!isEditingAddress ? (
              <button 
                onClick={() => setIsEditingAddress(true)}
                className="flex items-center gap-2 bg-white dark:bg-transparent hover:bg-gray-50 dark:hover:bg-white/5 border border-gray-200 dark:border-white/20 text-gray-700 dark:text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Edit <Pencil size={14} className="text-gray-500 dark:text-gray-300" />
              </button>
            ) : (
              <button 
                onClick={() => setIsEditingAddress(false)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Save <Check size={14} />
              </button>
            )}
          </div>
          
          <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-y-8 gap-x-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Country</p>
              {isEditingAddress ? (
                <input 
                  type="text" 
                  value={formData.country}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.country}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">City</p>
              {isEditingAddress ? (
                <input 
                  type="text" 
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.city}</p>
              )}
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Postal Code</p>
              {isEditingAddress ? (
                <input 
                  type="text" 
                  value={formData.postalCode}
                  onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-lg p-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-[#0A4A33]"
                />
              ) : (
                <p className="font-semibold text-gray-900 dark:text-white">{formData.postalCode}</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
"""

with open(filepath, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated ProfileClient.tsx with exact UI match.")

