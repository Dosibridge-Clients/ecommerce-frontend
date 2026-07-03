import React from "react";
import { DashboardLayoutWrapper } from "@/components/dashboard/DashboardLayoutWrapper";

export default function DashdarkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayoutWrapper>
      {children}
    </DashboardLayoutWrapper>
  );
}

