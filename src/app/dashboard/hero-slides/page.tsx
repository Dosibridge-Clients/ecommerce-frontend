import React from "react";
import HeroSlidesClient from "./HeroSlidesClient";
import { getHeroSlides } from "@/services/admin";

export const metadata = {
  title: "Hero Slides | Admin Dashboard",
  description: "Manage your hero carousel slides.",
};

export const dynamic = 'force-dynamic';

export default async function HeroSlidesPage() {
  const initialSlides = await getHeroSlides();
  return <HeroSlidesClient initialSlides={initialSlides} />;
}
