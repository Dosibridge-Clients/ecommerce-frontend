"use client";

import React from "react";
import { StatCards } from "@/components/dashboard/stat-cards";
import { RecentPerformanceChart } from "@/components/dashboard/charts";
import { RecentOrders } from "@/components/dashboard/recent-orders";

import { RecentCustomers } from "@/components/dashboard/recent-customers";

export default function DashboardClient({ initialStats }: { initialStats: any }) {
  return (
    <>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-[17px] font-bold text-gray-900 dark:text-white uppercase tracking-widest">
          Dashboard Overview
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-5 h-full">
           <StatCards initialData={initialStats} />
        </div>
        <div className="lg:col-span-7 h-full">
           <RecentPerformanceChart initialData={initialStats} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
         <RecentCustomers />
      </div>
    </>
  );
}
