"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ShoppingBasket, Users, Box, DollarSign } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function StatCards({ initialData }: { initialData?: any }) {
  // Try fetching dashboard stats
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => backendAPI.getDashboardStats(),
    staleTime: 30_000,
    initialData,
  });

  // Fetch true counts from all endpoints to ensure 100% real data
  const { data: productsData, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['admin-products-real-count'],
    queryFn: () => backendAPI.getProducts({ page: '1', page_size: '1' }),
  });
  
  const { data: customersData, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ['admin-customers-real-count'],
    queryFn: () => backendAPI.getCustomers({ page: 1, page_size: 1 }),
  });

  const { data: ordersData, isLoading: isLoadingOrders } = useQuery({
    queryKey: ['admin-orders-real-count'],
    queryFn: () => backendAPI.getOrders(),
  });

  // Calculate real values from raw data or fallback to stats response
  const realTotalProducts = productsData?.count ?? stats?.total_products ?? 0;
  const realTotalCustomers = customersData?.count ?? stats?.total_customers ?? 0;
  
  // Orders might be an array directly or have a count
  const ordersList = Array.isArray(ordersData) ? ordersData : (ordersData?.results || []);
  const realTotalOrders = ordersData?.count ?? (Array.isArray(ordersData) ? ordersData.length : (stats?.total_orders ?? 0));
  
  const realTotalRevenue = useMemo(() => {
    // Calculate manually from all successful orders to strictly enforce "Delivered" rule
    if (ordersList.length > 0) {
      return ordersList
        .filter((order: any) => {
          const status = order.status?.toLowerCase() || '';
          return status === 'delivered' || status === 'completed';
        })
        .reduce((sum: number, order: any) => sum + parseFloat(order.total_price || order.amount || order.total_amount || 0), 0);
    }
    return stats?.total_revenue || 0;
  }, [ordersList]);

  const isLoading = isLoadingStats || isLoadingProducts || isLoadingCustomers || isLoadingOrders;

  const cards = [
    {
      title: "Total Orders",
      value: isLoading ? "..." : `${Number(realTotalOrders).toLocaleString()}`,
      change: "+2.3% Last Week",
      isPositive: true,
      icon: ShoppingBasket,
    },
    {
      title: "Total Customers",
      value: isLoading ? "..." : `${Number(realTotalCustomers).toLocaleString()}`,
      change: "+0.1% Last Month",
      isPositive: true,
      icon: Users,
    },
    {
      title: "Total Products",
      value: isLoading ? "..." : `${Number(realTotalProducts).toLocaleString()}`,
      change: "-0.3% Last Month",
      isPositive: false,
      icon: Box,
    },
    {
      title: "Total Revenue",
      value: isLoading ? "..." : `৳${realTotalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: "-10.6% Last Month",
      isPositive: false,
      icon: DollarSign,
    }
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-full"
    >
      {cards.map((card, index) => (
        <motion.div
          key={index}
          variants={itemVariants as any}
          className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-xl p-5 flex flex-col justify-between"
        >
          <div className="flex justify-between items-start mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-[#3d2c23] flex items-center justify-center text-orange-500">
              <card.icon size={20} strokeWidth={2} />
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 dark:text-neutral-400 font-medium">{card.title}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {card.value}
              </h3>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <span className={`text-[10px] font-medium flex items-center gap-1 ${card.isPositive ? 'text-green-500' : 'text-rose-500'}`}>
              {card.isPositive ? '▲' : '▼'} {card.change}
            </span>
            <button className="text-[10px] font-semibold text-gray-500 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white transition-colors">
              View More
            </button>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
