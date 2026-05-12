'use client';

import React, { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/services/task.service';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/useAuthStore';
import { 
  ChevronLeft, 
  Calendar, 
  User, 
  Clock, 
  MessageSquare, 
  Paperclip,
  CheckCircle2,
  AlertCircle,
  Send,
  Trash2,
  FileText,
  Download,
  Plus,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TaskDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === 'Admin';

  const { data: task, isLoading } = useQuery({
    queryKey: ['task', id],
    queryFn: () => taskService.getTaskById(id as string),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (updates: any) => taskService.updateTask(id as string, updates),
    onSuccess: () => queryClient.invalidateQueries(['task', id]),
  });

  const commentMutation = useMutation({
    mutationFn: (text: string) => taskService.addComment(id as string, text),
    onSuccess: () => {
      queryClient.invalidateQueries(['task', id]);
      setCommentText('');
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => taskService.addAttachment(id as string, file),
    onSuccess: () => {
      queryClient.invalidateQueries(['task', id]);
    },
    onError: () => alert('Failed to upload file.')
  });

  const deleteAttachmentMutation = useMutation({
    mutationFn: (attachmentId: string) => taskService.deleteAttachment(id as string, attachmentId),
    onSuccess: () => queryClient.invalidateQueries(['task', id]),
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskService.deleteTask(id as string),
    onSuccess: () => router.push('/dashboard/tasks'),
  });

  if (isLoading) return <div className="p-8 text-white animate-pulse">Loading task details...</div>;
  if (!task) return <div className="p-8 text-center text-white">Task not found</div>;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    commentMutation.mutate(commentText);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 px-4">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors group"
      >
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold uppercase text-[10px] tracking-widest">Back to Dashboard</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="px-4 py-1 rounded-full text-[10px] font-black uppercase">
                {task.status}
              </Badge>
              <Badge variant={task.priority === 'High' ? 'destructive' : 'primary'} className="px-4 py-1 rounded-full text-[10px] font-black uppercase">
                {task.priority} Priority
              </Badge>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tighter leading-tight">
              {task.title}
            </h1>
          </div>

          <div className="glass p-8 rounded-[32px] border border-white/5 space-y-6">
            <h3 className="text-xs font-black text-white uppercase tracking-widest opacity-30">Description</h3>
            <p className="text-muted-foreground leading-relaxed text-lg font-medium">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-black text-white flex items-center gap-3">
              <MessageSquare size={22} className="text-primary" />
              Activity & Comments
            </h3>
            
            <form onSubmit={handleAddComment} className="relative group">
              <input 
                type="text" 
                placeholder="Write a comment..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 pr-16 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30 font-medium"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button 
                type="submit"
                disabled={commentMutation.isLoading || !commentText.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 disabled:opacity-50 transition-all"
              >
                <Send size={18} />
              </button>
            </form>

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {task.comments?.map((comment: any) => (
                  <motion.div 
                    key={comment._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass p-5 rounded-2xl border border-white/5 flex gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                      {comment.userId?.name?.[0]}
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-white">{comment.userId?.name}</p>
                        <span className="text-[10px] text-muted-foreground font-medium">{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-muted-foreground font-medium leading-relaxed">{comment.text}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="space-y-8 sticky top-8">
          <div className="glass p-8 rounded-[32px] border border-white/5 space-y-8">
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Assignee</h4>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary font-black text-xl">
                  {task.assignedTo?.name?.[0] || 'U'}
                </div>
                <div>
                  <p className="text-sm font-black text-white">{task.assignedTo?.name || 'Unassigned'}</p>
                  <p className="text-xs text-muted-foreground font-medium">{task.assignedTo?.email || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Attachments</h4>
              <div className="space-y-3">
                {task.attachments?.map((file: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 group transition-all hover:bg-white/10">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <FileText size={16} className="text-primary shrink-0" />
                      <span className="text-xs font-bold text-white truncate">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <a 
                        href={file.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all"
                      >
                        <Download size={14} />
                      </a>
                      {isAdmin && (
                        <button 
                          onClick={() => { if(confirm('Remove this attachment?')) deleteAttachmentMutation.mutate(file._id); }}
                          className="p-1.5 rounded-lg hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                <Button 
                  variant="outline" 
                  className="w-full gap-2 rounded-xl py-5 border-dashed border-white/10 text-xs font-bold"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadMutation.isLoading}
                >
                  <Plus size={14} />
                  {uploadMutation.isLoading ? 'Uploading...' : 'Add Attachment'}
                </Button>
              </div>
            </div>

            <div className="pt-4 space-y-3">
              <Button 
                onClick={() => updateMutation.mutate({ status: 'Done' })}
                disabled={task.status === 'Done' || updateMutation.isLoading}
                className="w-full gap-3 rounded-2xl shadow-xl shadow-primary/20 py-7 font-black text-lg"
              >
                <CheckCircle2 size={24} />
                {task.status === 'Done' ? 'Completed' : 'Mark as Done'}
              </Button>
            </div>
          </div>

          {isAdmin && (
            <div className="bg-destructive/5 border border-destructive/10 p-8 rounded-[32px] space-y-4">
              <h4 className="text-[10px] font-black text-destructive uppercase tracking-[0.2em] flex items-center gap-2">
                <AlertCircle size={14} />
                Danger Zone
              </h4>
              <Button 
                variant="destructive" 
                className="w-full rounded-2xl py-6 font-black text-sm gap-2 shadow-xl shadow-destructive/20"
                onClick={() => { if(confirm('Delete task permanently?')) deleteMutation.mutate(); }}
                disabled={deleteMutation.isLoading}
              >
                <Trash2 size={18} />
                Delete Task
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
