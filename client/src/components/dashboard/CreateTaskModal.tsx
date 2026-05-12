'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { taskService } from '@/services/task.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateTaskModal = ({ isOpen, onClose }: CreateTaskModalProps) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Todo',
    dueDate: '',
  });

  const mutation = useMutation({
    mutationFn: async (newTask: any) => {
      return taskService.createTask(newTask);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      setFormData({ title: '', description: '', priority: 'Medium', status: 'Todo', dueDate: '' });
      onClose();
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to create task');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    mutation.mutate(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Task">
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Task Title</label>
          <input 
            type="text" 
            required
            placeholder="e.g., Design Landing Page" 
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30 shadow-inner"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Description</label>
          <textarea 
            placeholder="What needs to be done?" 
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30 resize-none shadow-inner"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Priority</label>
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 shadow-inner">
              {['Low', 'Medium', 'High'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: p })}
                  className={cn(
                    "flex-1 py-2 text-[10px] font-black rounded-xl transition-all uppercase",
                    formData.priority === p ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-white"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Due Date</label>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="date" 
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-2.5 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all [color-scheme:dark]"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <Button type="button" variant="outline" className="flex-1 rounded-2xl py-6 font-bold border-white/10" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1 rounded-2xl py-6 font-bold shadow-xl shadow-primary/20" disabled={mutation.isLoading}>
            {mutation.isLoading ? 'Creating...' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
