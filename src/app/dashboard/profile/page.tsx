import React from "react";
import AdminProfileClient from "./ProfileClient";

export const metadata = {
  title: "Profile | Admin Dashboard",
  description: "Manage your administrator account settings.",
};

export default function AdminProfilePage() {
  return <AdminProfileClient />;
}
