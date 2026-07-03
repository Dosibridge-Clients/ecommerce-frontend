import React from "react";
import { getDashboardStats } from "@/services/admin";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Admin Dashboard | DosiShop",
  description: "Manage your store, track orders, and view analytics.",
};

export default async function PremiumDashboard() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login');
  
  let stats = null;
  try {
    stats = await getDashboardStats();
  } catch (error) {
    console.error("Failed to fetch initial stats");
  }

  return <DashboardClient initialStats={stats} />;
}
