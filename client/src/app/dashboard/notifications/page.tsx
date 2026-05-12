'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle2, MessageSquare, UserPlus, Clock, X, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const initialNotifications = [
  { id: 1, title: 'New Task Assigned', message: 'Alex assigned you "Design Dashboard UI"', time: '2 mins ago', type: 'task', read: false },
  { id: 2, title: 'Team Invitation', message: 'You have been invited to "Marketing Team"', time: '1 hour ago', type: 'team', read: false },
  { id: 3, title: 'Task Completed', message: 'Sarah completed "API Integration"', time: '3 hours ago', type: 'success', read: true },
  { id: 4, title: 'Mention', message: 'Michael mentioned you in a comment', time: '5 hours ago', type: 'comment', read: true },
];

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState(initialNotifications);

  const markAllRead = () => {
    setNotifs(notifs.map(n => ({ ...n, read: true })));
  };

  const clearAll = () => {
    if (confirm('Clear all notifications?')) {
      setNotifs([]);
    }
  };

  const deleteOne = (id: number) => {
    setNotifs(notifs.filter(n => n.id !== id));
  };

  const markRead = (id: number) => {
    setNotifs(notifs.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter">Notifications</h1>
          <p className="text-muted-foreground font-medium">Stay updated with your team activities.</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="text-xs rounded-xl border-white/10"
            onClick={markAllRead}
            disabled={notifs.length === 0}
          >
            Mark all as read
          </Button>
          <Button 
            variant="destructive" 
            className="p-2 rounded-xl h-10 w-10 shadow-lg shadow-destructive/20"
            onClick={clearAll}
            disabled={notifs.length === 0}
          >
            <Trash2 size={18} />
          </Button>
        </div>
      </div>

      <div className="glass rounded-3xl border border-white/5 overflow-hidden divide-y divide-white/5">
        <AnimatePresence mode="popLayout">
          {notifs.map((notif) => (
            <motion.div
              key={notif.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`p-6 flex gap-4 transition-colors relative group ${!notif.read ? 'bg-primary/5' : ''}`}
              onClick={() => markRead(notif.id)}
            >
              {!notif.read && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
              )}
              
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${
                notif.type === 'task' ? 'bg-blue-500/20 text-blue-500' :
                notif.type === 'team' ? 'bg-purple-500/20 text-purple-500' :
                notif.type === 'success' ? 'bg-emerald-500/20 text-emerald-500' :
                'bg-amber-500/20 text-amber-500'
              }`}>
                {notif.type === 'task' && <CheckCircle2 size={24} />}
                {notif.type === 'team' && <UserPlus size={24} />}
                {notif.type === 'success' && <Check size={24} />}
                {notif.type === 'comment' && <MessageSquare size={24} />}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className={`text-sm font-bold transition-colors ${notif.read ? 'text-white/60' : 'text-white'}`}>
                    {notif.title}
                  </h4>
                  <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{notif.time}</span>
                </div>
                <p className={`text-sm leading-relaxed transition-colors ${notif.read ? 'text-muted-foreground/50' : 'text-muted-foreground'}`}>
                  {notif.message}
                </p>
              </div>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  deleteOne(notif.id);
                }}
                className="p-2 rounded-xl hover:bg-white/10 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
              >
                <X size={18} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {notifs.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center space-y-4"
          >
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
              <Bell className="text-muted-foreground opacity-20" size={40} />
            </div>
            <div className="space-y-1">
              <p className="text-white font-bold text-lg">All caught up!</p>
              <p className="text-muted-foreground text-sm font-medium">No new notifications to show.</p>
            </div>
            <Button variant="outline" className="rounded-xl border-white/5" onClick={() => setNotifs(initialNotifications)}>
              Restore Demo Data
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
