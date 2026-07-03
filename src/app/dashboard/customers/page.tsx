import React from "react";
import AdminCustomersClient from "./CustomersClient";
import { getAdminUsers } from "@/services/admin";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Customers | Admin Dashboard",
  description: "Manage your customers and staff members.",
};

export default async function AdminCustomersPage() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login');

  return <AdminCustomersClient />;
}
