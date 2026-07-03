import React from "react";
import AdminContactsClient from "./ContactsClient";
import { getContacts } from "@/services/admin";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Contacts | Admin Dashboard",
  description: "Manage contact messages.",
};

export default async function AdminContactsPage() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login');

  return <AdminContactsClient />;
}
