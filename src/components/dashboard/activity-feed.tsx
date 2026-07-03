"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShoppingBag, UserPlus, Star, AlertCircle, CheckCircle2 } from "lucide-react";

const activities = [
  {
    id: 1,
    type: "order",
    title: "New Order #4821",
    description: "MacBook Pro M3 Max - $3,499.00",
    time: "2 mins ago",
    icon: ShoppingBag,
    color: "bg-blue-500",
  },
  {
    id: 2,
    type: "user",
    title: "New Customer",
    description: "Sarah Jenkins signed up",
    time: "15 mins ago",
    icon: UserPlus,
    color: "bg-emerald-500",
  },
  {
    id: 3,
    type: "review",
    title: "5 Star Review",
    description: "AirPods Pro 2 - 'Amazing sound quality!'",
    time: "1 hour ago",
    icon: Star,
    color: "bg-amber-500",
  },
  {
    id: 4,
    type: "alert",
    title: "Low Stock Alert",
    description: "Only 2 items left: iPad Air Case",
    time: "3 hours ago",
    icon: AlertCircle,
    color: "bg-rose-500",
  },
  {
    id: 5,
    type: "system",
    title: "System Update",
    description: "Payment gateway successfully updated",
    time: "5 hours ago",
    icon: CheckCircle2,
    color: "bg-purple-500",
  }
];

export function ActivityFeed() {
  return (
    <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl p-6 transition-colors shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
          <p className="text-sm text-gray-500 dark:text-neutral-500">Live feed of events</p>
        </div>
        <button className="text-xs font-medium text-emerald-600 dark:text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
          View All
        </button>
      </div>

      <div className="relative pl-3">
        {/* Vertical Line */}
        <div className="absolute left-6 top-2 bottom-2 w-px bg-gray-200 dark:bg-white/10" />

        <div className="flex flex-col gap-6">
          {activities.map((activity, index) => (
            <motion.div 
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex gap-4 relative"
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${activity.color} shadow-sm shadow-black/20 ring-4 ring-white dark:ring-[#0a0a0a]`}>
                <activity.icon size={12} className="text-white" />
              </div>
              <div className="flex-1 pb-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {activity.title}
                  </h4>
                  <span className="text-xs text-gray-400 dark:text-neutral-600 whitespace-nowrap ml-2">
                    {activity.time}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-neutral-400">
                  {activity.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
