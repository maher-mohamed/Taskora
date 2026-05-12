'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/common/Sidebar';
import { CreateTaskModal } from '@/components/dashboard/CreateTaskModal';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, Plus, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/useUIStore';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { useAuthStore } from '@/store/useAuthStore';
import { User, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { searchQuery, setSearchQuery } = useUIStore();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const { user, logout } = useAuthStore();

  // Debounce search query update
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(localSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, setSearchQuery]);

  return (
    <div className="flex h-screen overflow-hidden mesh-gradient">
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-0 z-50 lg:relative lg:inset-auto lg:flex",
        isMobileMenuOpen ? "flex" : "hidden lg:flex"
      )}>
        <div 
          className="absolute inset-0 bg-black/60 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <Sidebar onCollapse={() => setIsMobileMenuOpen(false)} />
      </div>

      <main className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-4 lg:px-8 border-b border-white/5 glass z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 text-white"
            >
              <Menu size={24} />
            </button>
            
            <div className="hidden sm:flex items-center gap-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5 w-64 lg:w-96 group focus-within:border-primary/50 transition-all">
              <Search size={18} className="text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search..." 
                className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-muted-foreground"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-4">
            <Dropdown trigger={
              <button className="p-2 rounded-xl hover:bg-white/5 transition-colors relative">
                <Bell size={20} className="text-muted-foreground" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
              </button>
            }>
              <div className="p-4 border-b border-white/5">
                <h4 className="text-sm font-bold text-white">Notifications</h4>
              </div>
              <div className="max-h-64 overflow-y-auto p-1">
                {[1, 2].map((i) => (
                  <DropdownItem key={i} onClick={() => {}}>
                    <div className="flex flex-col gap-1">
                      <p className="text-xs text-white font-medium">New task assigned to you</p>
                      <p className="text-[10px] text-muted-foreground">2 minutes ago</p>
                    </div>
                  </DropdownItem>
                ))}
              </div>
              <div className="p-2 border-t border-white/5">
                <Link href="/dashboard/notifications" className="block w-full text-center text-xs text-primary font-bold hover:underline py-1">
                  View all notifications
                </Link>
              </div>
            </Dropdown>

            <div className="h-8 w-px bg-white/10 mx-1 lg:mx-2 hidden sm:block" />

            <Dropdown trigger={
              <button className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/5 transition-all">
                <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm uppercase">
                  {user?.name?.[0] || 'U'}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-white leading-none">{user?.name || 'User'}</p>
                  <p className="text-[10px] text-muted-foreground mt-1 font-medium">Pro Plan</p>
                </div>
              </button>
            }>
              <DropdownItem onClick={() => {}}>
                <User size={14} />
                <span>My Profile</span>
              </DropdownItem>
              <Link href="/dashboard/settings">
                <DropdownItem>
                  <Settings size={14} />
                  <span>Settings</span>
                </DropdownItem>
              </Link>
              <div className="h-px bg-white/5 my-1" />
              <DropdownItem variant="destructive" onClick={logout}>
                <LogOut size={14} />
                <span>Logout</span>
              </DropdownItem>
            </Dropdown>

            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white p-2 lg:px-4 lg:py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-primary/20"
            >
              <Plus size={20} />
              <span className="hidden lg:inline">New Task</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <section className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
          {children}
        </section>
      </main>

      <CreateTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
