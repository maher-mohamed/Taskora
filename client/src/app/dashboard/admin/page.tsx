'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  UserPlus, 
  History, 
  MoreHorizontal,
  Mail,
  Shield,
  ArrowUpRight,
  Trash2,
  Edit2
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import Link from 'next/link';

const users = [
  { id: 1, name: 'Alex Johnson', email: 'alex@taskora.io', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Sarah Miller', email: 'sarah@taskora.io', role: 'Member', status: 'Active' },
  { id: 3, name: 'Michael Chen', email: 'michael@taskora.io', role: 'Member', status: 'Away' },
  { id: 4, name: 'Emma Wilson', email: 'emma@taskora.io', role: 'Member', status: 'Inactive' },
];

export default function AdminPage() {
  const { data: activities = [], isLoading: isLoadingLogs } = useQuery({
    queryKey: ['activities'],
    queryFn: async () => {
      const res = await api.get('/activities');
      return res.data;
    },
  });

  const auditLogs = activities.map((log: any) => ({
    id: log._id,
    user: log.userId?.name || 'System',
    action: log.action.replace(/_/g, ' ').toLowerCase(),
    time: new Date(log.createdAt).toLocaleTimeString(),
    type: log.action.includes('DELETED') ? 'warning' : log.action.includes('CREATED') ? 'success' : 'info'
  }));

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter">Admin Suite</h1>
          <p className="text-muted-foreground font-medium">System-wide control and audit logging.</p>
        </div>
        <Button className="gap-2 rounded-2xl shadow-xl shadow-primary/20">
          <UserPlus size={18} />
          <span>Invite Member</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Management Table */}
        <div className="lg:col-span-2 glass rounded-3xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
            <h3 className="font-bold text-lg text-white">System Users</h3>
            <Link href="/dashboard/team">
              <button className="text-xs text-primary font-bold hover:underline uppercase tracking-widest">View All</button>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-muted-foreground text-[10px] uppercase font-black tracking-[0.2em] bg-white/[0.01]">
                  <th className="px-6 py-5">User</th>
                  <th className="px-6 py-5">Role</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold shadow-inner">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user.role === 'Admin' ? (
                          <ShieldCheck size={14} className="text-primary" />
                        ) : (
                          <Shield size={14} className="text-muted-foreground" />
                        )}
                        <span className="text-xs font-bold text-white uppercase">{user.role}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={user.status === 'Active' ? 'success' : user.status === 'Away' ? 'warning' : 'outline'} className="rounded-full px-2 py-0.5 text-[9px] font-black uppercase">
                        {user.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Dropdown trigger={
                        <button className="p-2 rounded-xl hover:bg-white/5 text-muted-foreground group-hover:text-white transition-colors">
                          <MoreHorizontal size={18} />
                        </button>
                      }>
                        <DropdownItem onClick={() => {}}>
                          <Edit2 size={14} />
                          <span>Edit Role</span>
                        </DropdownItem>
                        <div className="h-px bg-white/5 my-1" />
                        <DropdownItem variant="destructive" onClick={() => {}}>
                          <Trash2 size={14} />
                          <span>Suspend User</span>
                        </DropdownItem>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="glass rounded-3xl border border-white/5 flex flex-col h-fit">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <History size={18} className="text-primary" />
              <h3 className="font-bold text-lg text-white">Audit Logs</h3>
            </div>
            <ArrowUpRight size={18} className="text-muted-foreground" />
          </div>
          <div className="p-6 space-y-8 max-h-[500px] overflow-y-auto custom-scrollbar">
            {isLoadingLogs ? (
              <div className="text-xs text-muted-foreground animate-pulse">Loading system events...</div>
            ) : auditLogs.map((log) => (
              <div key={log.id} className="flex gap-4 relative group">
                <div className="absolute top-10 left-1.5 bottom-0 w-px bg-white/5 group-last:hidden" />
                <div className={cn(
                  "w-3 h-3 rounded-full mt-1.5 shrink-0 shadow-lg",
                  log.type === 'info' && "bg-blue-500 shadow-blue-500/20",
                  log.type === 'update' && "bg-purple-500 shadow-purple-500/20",
                  log.type === 'success' && "bg-emerald-500 shadow-emerald-500/20",
                  log.type === 'warning' && "bg-amber-500 shadow-amber-500/20",
                )} />
                <div className="space-y-1">
                  <p className="text-sm text-white font-medium leading-snug">
                    <span className="text-muted-foreground font-bold">{log.user}</span> <span className="capitalize">{log.action}</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter opacity-60">{log.time}</p>
                </div>
              </div>
            ))}
            {!isLoadingLogs && auditLogs.length === 0 && (
              <div className="text-xs text-muted-foreground">No recent activity.</div>
            )}
          </div>
          <div className="p-6 pt-0 mt-auto">
            <Button variant="outline" className="w-full text-xs rounded-xl border-white/10" onClick={() => window.print()}>Download History</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
