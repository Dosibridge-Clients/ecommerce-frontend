import React from "react";
import AdminOrdersClient from "./OrdersClient";
import { getAdminOrders } from "@/services/admin";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Orders | Admin Dashboard",
  description: "Manage your orders.",
};

export default async function AdminOrdersPage() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login');

  return <AdminOrdersClient />;
}
