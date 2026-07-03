import React from "react";
import { ProductsClient } from "@/components/dashboard/products/ProductsClient";
import { getProducts } from "@/services/admin";

export const metadata = {
  title: "Products | Admin Dashboard",
  description: "Manage your products.",
};

export default async function ProductsPage() {
  return <ProductsClient />;
}
