import React from "react";
import AdminReviewsClient from "./ReviewsClient";
import { getReviews } from "@/services/admin";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Reviews | Admin Dashboard",
  description: "Manage product reviews.",
};

export default async function AdminReviewsPage() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login');

  return <AdminReviewsClient />;
}
