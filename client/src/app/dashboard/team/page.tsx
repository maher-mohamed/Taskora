'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Users, UserPlus, Mail, Shield, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { InviteModal } from '@/components/dashboard/InviteModal';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';

export default function TeamPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['team-members'],
    queryFn: async () => {
      const res = await api.get('/teams/members');
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/teams/members/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['team-members']);
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-none">Team Members</h1>
          <p className="text-muted-foreground font-medium mt-2">Manage your team and their permissions.</p>
        </div>
        <Button className="gap-2 rounded-2xl shadow-xl shadow-primary/20 py-6 px-6 font-bold" onClick={() => setIsModalOpen(true)}>
          <UserPlus size={20} />
          <span>Invite Member</span>
        </Button>
      </div>

      <InviteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass h-48 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member: any) => (
            <motion.div
              key={member._id}
              whileHover={{ y: -5 }}
              className="glass p-6 rounded-3xl border border-white/5 hover:border-white/10 transition-all space-y-4 group relative overflow-hidden"
            >
              <div className="flex items-start justify-between relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/20 flex items-center justify-center text-primary font-black text-xl shadow-inner">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                
                <Dropdown trigger={
                  <button className="text-muted-foreground hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5">
                    <MoreHorizontal size={20} />
                  </button>
                }>
                  <DropdownItem onClick={() => {}}>
                    <Edit2 size={14} />
                    <span>Edit Role</span>
                  </DropdownItem>
                  <div className="h-px bg-white/5 my-1" />
                  <DropdownItem variant="destructive" onClick={() => { if(confirm('Remove member?')) deleteMutation.mutate(member._id); }}>
                    <Trash2 size={14} />
                    <span>Remove Member</span>
                  </DropdownItem>
                </Dropdown>
              </div>

              <div className="relative z-10">
                <h3 className="text-lg font-bold text-white leading-none">{member.name}</h3>
                <div className="flex items-center gap-2 text-muted-foreground text-xs mt-3">
                  <Mail size={12} className="text-primary/60" />
                  <span className="font-medium">{member.email}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
                <div className="flex items-center gap-2">
                  <Shield size={14} className="text-primary" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">{member.role}</span>
                </div>
                <Badge variant="success" className="rounded-full px-2 py-0.5 text-[9px] font-black uppercase">Active</Badge>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!isLoading && members.length === 0 && (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
          <p className="text-muted-foreground font-medium">No members found. Invite someone!</p>
        </div>
      )}
    </div>
  );
}
