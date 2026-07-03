import React from "react";
import AdminCategoriesClient from "./CategoriesClient";
import { getCategories } from "@/services/admin";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Categories | Admin Dashboard",
  description: "Manage product categories.",
};

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login');

  return <AdminCategoriesClient />;
}
