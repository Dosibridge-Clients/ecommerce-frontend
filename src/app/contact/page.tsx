"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { backendAPI } from "@/services/backendAPI";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, Loader2 } from "lucide-react";

export default function StorefrontContactPage() {
  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const data = await backendAPI.getFooterSettings();
        setSettings(data);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      }
    }
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) return;

    setIsSubmitting(true);
    try {
      await backendAPI.createContact({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim()
      });

      // Clear form
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setSubmitSuccess(true);

      // Clear success message after 5 seconds
      setTimeout(() => setSubmitSuccess(false), 6000);
    } catch (error) {
      console.error("Failed to submit contact message:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
      <Header />

      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[1200px] py-12">

        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight font-serif mb-4">Contact Us</h1>
          <p className="text-gray-500 leading-relaxed text-sm">
            Have questions about our products, orders, or partnerships? Drop us a message below and our support team will get back to you shortly.
          </p>
        </div>

        {/* Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white p-8 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-gray-100 mb-12">

          {/* Contact Details (Left) */}
          <div className="lg:col-span-5 space-y-8 lg:border-r lg:border-gray-100 lg:pr-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 font-serif mb-6">Store Info</h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                Feel free to contact us via phone, email, or visit our retail store. We're here to assist you during business hours.
              </p>
            </div>

            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-gray-700 shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Our Location</h3>
                  <p className="text-gray-500 text-sm mt-1 leading-relaxed whitespace-pre-wrap">
                    {settings?.address || '123 Tech Avenue, Level 4,\nDhaka 1212, Bangladesh'}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-gray-700 shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Call Us</h3>
                  <p className="text-gray-500 text-sm mt-1 whitespace-pre-wrap">
                    {settings?.phone || '+880 9612-345678\n+880 1712-345678'}
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-gray-700 shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Email Inquiries</h3>
                  <p className="text-gray-500 text-sm mt-1 whitespace-pre-wrap">
                    {settings?.email || 'support@dosishop.com\ninfo@dosishop.com'}
                  </p>
                </div>
              </div>

              {/* Open Hours */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-gray-700 shrink-0">
                  <Clock size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Business Hour</h3>
                  <p className="text-gray-500 text-sm mt-1 leading-relaxed">
                    Saturday – Thursday:<br />
                    10:00 AM – 08:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form (Right) */}
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold text-gray-900 font-serif mb-6">Send Message</h2>

            {submitSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl flex items-start gap-4">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg shrink-0">
                  <CheckCircle2 size={24} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-emerald-950 text-base">Message Sent Successfully!</h3>
                  <p className="text-emerald-800 text-sm leading-relaxed">
                    Thank you for reaching out. Your submission has been saved to our inbox, and we'll reply to your email as soon as possible.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="name" className="block text-xs font-semibold text-gray-700">Full Name *</label>
                    <input
                      id="name"
                      type="text"
                      required
                      placeholder="e.g. Liam Vance"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="block text-xs font-semibold text-gray-700">Email Address *</label>
                    <input
                      id="email"
                      type="email"
                      required
                      placeholder="e.g. liam@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label htmlFor="phone" className="block text-xs font-semibold text-gray-700">Phone Number</label>
                    <input
                      id="phone"
                      type="tel"
                      placeholder="e.g. +880 1712-345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Subject */}
                  <div className="space-y-1.5">
                    <label htmlFor="subject" className="block text-xs font-semibold text-gray-700">Subject *</label>
                    <input
                      id="subject"
                      type="text"
                      required
                      placeholder="e.g. Bulk discount question"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <label htmlFor="message" className="block text-xs font-semibold text-gray-700">Message Content *</label>
                  <textarea
                    id="message"
                    required
                    rows={6}
                    placeholder="Type your message details here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-black hover:bg-gray-800 text-white font-bold px-8 py-3.5 rounded-xl text-xs tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      SENDING MESSAGE...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      SEND MESSAGE
                    </>
                  )}
                </button>

              </form>
            )}
          </div>

        </div>

      </div>

      <Footer />
    </main>
  );
}
