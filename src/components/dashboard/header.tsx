"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { Bell, Search, Store, Menu, Moon, Sun, User, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";

export function DashboardHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);
  
  // Format pathname to display as a title
  const title = pathname === '/dashboard' 
    ? 'Overview' 
    : pathname.split('/').pop()?.replace(/-/g, ' ') || 'Dashboard';

  return (
    <header className="h-16 border-b border-gray-200 dark:border-white/5 bg-white/80 dark:bg-black/80 backdrop-blur-md flex items-center justify-between px-4 lg:px-10 sticky top-0 z-40 transition-colors">
      <div className="flex items-center gap-4">
        {onMenuClick && (
          <button 
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-md"
          >
            <Menu size={20} />
          </button>
        )}
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white capitalize hidden sm:block">{title}</h2>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="relative hidden sm:flex items-center">
          <Search size={14} className="absolute left-3 text-gray-400 dark:text-neutral-500" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="bg-gray-100 dark:bg-[#111] border border-transparent dark:border-white/5 focus:border-emerald-500/50 focus:bg-white dark:focus:bg-[#111] text-xs rounded-full block w-56 pl-9 pr-14 py-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-neutral-500"
          />
          <kbd className="absolute right-3 px-1.5 py-0.5 rounded border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[10px] font-medium text-gray-400 dark:text-neutral-500 font-sans">
            ⌘K
          </kbd>
        </div>

        <Link 
          href="/" 
          target="_blank"
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-gray-700 dark:text-emerald-500 transition-colors text-sm font-medium border border-transparent dark:border-emerald-500/20"
        >
          <Store size={16} />
          <span className="hidden lg:inline">Storefront</span>
        </Link>

        {mounted && (
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        <button className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-[#000000]"></span>
        </button>

        <div className="relative ml-2">
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="h-8 w-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white dark:text-black font-bold text-sm shrink-0 shadow-sm shadow-emerald-500/20 hover:ring-2 ring-emerald-500/50 ring-offset-2 dark:ring-offset-black transition-all"
          >
            {session?.user?.name?.[0]?.toUpperCase() || session?.user?.email?.[0]?.toUpperCase() || 'A'}
          </button>

          <AnimatePresence>
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)}></div>
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg shadow-black/5 dark:shadow-black/50 overflow-hidden z-40"
                >
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-white/5">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {session?.user?.name || "Admin User"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-neutral-500 truncate">
                      {session?.user?.email || "admin@example.com"}
                    </p>
                  </div>
                  <div className="p-1">
                    <Link href="/dashboard/profile" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-md transition-colors">
                      <User size={16} /> My Profile
                    </Link>
                    <Link href="/dashboard/settings" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-md transition-colors">
                      <Settings size={16} /> Settings
                    </Link>
                  </div>
                  <div className="p-1 border-t border-gray-100 dark:border-white/5">
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-md transition-colors">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
