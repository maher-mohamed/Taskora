'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Mail, Shield, UserPlus, X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { cn } from '@/lib/utils';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InviteModal = ({ isOpen, onClose }: InviteModalProps) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Member');
  const queryClient = useQueryClient();

  const inviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string }) => api.post('/teams/invite', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['team-members']);
      onClose();
      setEmail('');
      alert('Member invited successfully!');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to invite member');
    }
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    inviteMutation.mutate({ email, role });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite New Member">
      <form onSubmit={handleInvite} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@taskora.io"
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Assign Role</label>
            <div className="grid grid-cols-2 gap-4">
              {['Member', 'Admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    "p-5 rounded-2xl border transition-all flex flex-col items-center gap-3",
                    role === r 
                      ? "bg-primary/10 border-primary text-primary shadow-lg shadow-primary/10" 
                      : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                  )}
                >
                  <Shield size={24} className={role === r ? "text-primary" : "text-muted-foreground"} />
                  <span className="text-sm font-bold uppercase tracking-widest">{r}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <Button type="button" variant="outline" className="flex-1 rounded-2xl py-6 font-bold border-white/10" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1 rounded-2xl py-6 font-bold shadow-xl shadow-primary/20" disabled={inviteMutation.isLoading}>
            {inviteMutation.isLoading ? 'Inviting...' : 'Send Invite'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
