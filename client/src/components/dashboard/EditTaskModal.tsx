'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { taskService } from '@/services/task.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Calendar, Save } from 'lucide-react';

interface EditTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: any;
}

export const EditTaskModal = ({ isOpen, onClose, task }: EditTaskModalProps) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Todo',
    dueDate: '',
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'Medium',
        status: task.status || 'Todo',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      });
    }
  }, [task]);

  const updateMutation = useMutation({
    mutationFn: (updates: any) => taskService.updateTask(task._id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      onClose();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskService.deleteTask(task._id),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Task Details">
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Title</label>
          <input 
            type="text" 
            required
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-inner"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Description</label>
          <textarea 
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none shadow-inner"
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
                    formData.priority === p ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"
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
          <Button 
            type="button" 
            variant="destructive" 
            className="flex-1 gap-2 rounded-2xl py-6 font-bold"
            onClick={() => { if(confirm('Delete this task?')) deleteMutation.mutate(); }}
            disabled={deleteMutation.isLoading}
          >
            <Trash2 size={18} />
            <span className="hidden sm:inline">Delete</span>
          </Button>
          <Button type="submit" className="flex-[2] gap-2 rounded-2xl py-6 font-bold shadow-xl shadow-primary/20" disabled={updateMutation.isLoading}>
            <Save size={18} />
            <span>{updateMutation.isLoading ? 'Saving...' : 'Save Changes'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
