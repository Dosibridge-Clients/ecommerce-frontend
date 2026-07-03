"use client";

import React, { useState } from "react";
import {
  LayoutDashboard, BarChart2, ShoppingCart, Users,
  Box, TrendingUp, ChevronDown, PlusCircle, List, Tags, MessageSquare, Mail, LogOut, Package, Settings, Images, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { name: "Profile", icon: Users, href: "/dashboard/profile" },
];

const commerceItems: any[] = [
  {
    name: "Orders",
    icon: ShoppingCart,
    href: "/dashboard/orders"
  },
  {
    name: "Products",
    icon: Box,
    href: "/dashboard/products",
  },
  {
    name: "Categories",
    icon: Tags,
    href: "/dashboard/categories"
  },
  {
    name: "Customers",
    icon: Users,
    href: "/dashboard/customers"
  },
  {
    name: "Reviews",
    icon: MessageSquare,
    href: "/dashboard/reviews"
  },
  {
    name: "Contacts",
    icon: Mail,
    href: "/dashboard/contacts"
  },
  {
    name: "Hero Slides",
    icon: Images,
    href: "/dashboard/hero-slides"
  },
  {
    name: "Footer",
    icon: Settings,
    href: "/dashboard/footer"
  }
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user as any;
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    Products: true // Default open to show the new CRUD options
  });
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const toggleMenu = (name: string) => {
    setOpenMenus(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 bg-white dark:bg-black border-r border-gray-200 dark:border-white/5 flex flex-col p-6 h-screen sticky top-0 overflow-y-auto custom-scrollbar transition-colors"
    >
      <div className="flex items-center gap-3 mb-10 px-2 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white dark:text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <TrendingUp size={18} strokeWidth={3} />
        </div>
        <div className="text-xl font-bold text-gray-900 dark:text-white tracking-wide">
          DOSI<span className="font-medium text-gray-500 dark:text-neutral-500 text-sm tracking-wider">SHOP</span>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-1">
        <div className="text-[10px] font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-widest mt-4 mb-2 ml-2">Overview</div>
        {navItems.map((item, idx) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} passHref legacyBehavior>
              <motion.a
                onClick={onNavigate}
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                    ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
                    : "text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                  }`}
              >
                <item.icon size={18} />
                {item.name}
              </motion.a>
            </Link>
          )
        })}

        <div className="text-[10px] font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-widest mt-8 mb-2 ml-2">Commerce</div>
        {commerceItems.map((item) => (
          <div key={item.name} className="flex flex-col">
            <motion.div
              whileHover={{ x: 4 }}
              onClick={() => {
                if (item.subItems) toggleMenu(item.name);
                if (item.href) {
                  router.push(item.href);
                  onNavigate?.();
                }
              }}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${pathname === item.href || (item.subItems && item.subItems.some((sub: any) => pathname === sub.href))
                  ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
                  : "text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} />
                {item.name}
              </div>
              <div className="flex items-center gap-2">
                {item.badge && (
                  <span className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-500 text-[10px] px-2 py-0.5 rounded-full font-bold">
                    {item.badge}
                  </span>
                )}
                {item.subItems && (
                  <ChevronDown size={14} className={`transition-transform duration-200 ${openMenus[item.name] ? "rotate-180" : ""}`} />
                )}
              </div>
            </motion.div>

            {/* Submenu */}
            {item.subItems && (
              <AnimatePresence>
                {openMenus[item.name] && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden ml-9 flex flex-col gap-1 mt-1 border-l border-gray-200 dark:border-white/10 pl-2"
                  >
                    {item.subItems.map((sub: any) => (
                      <Link key={sub.name} href={sub.href || "#"} passHref legacyBehavior>
                        <motion.a
                          onClick={onNavigate}
                          whileHover={{ x: 4 }}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-all duration-200"
                        >
                          <sub.icon size={14} />
                          {sub.name}
                        </motion.a>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        ))}
      </nav>

      <div className="mt-8 shrink-0 border-t border-gray-200 dark:border-white/5 pt-4">
        <div className="flex items-center justify-between px-2 py-2 mb-4">
          <button
            disabled={isLoggingOut}
            onClick={async () => {
              setIsLoggingOut(true);
              await signOut({ callbackUrl: '/' });
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50"
          >
            {isLoggingOut ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <LogOut size={18} />
            )}
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}

