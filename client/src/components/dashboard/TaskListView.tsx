'use client';

import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { Calendar, User, MoreHorizontal, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/services/task.service';

interface TaskListViewProps {
  tasks: any[];
  onTaskClick: (task: any) => void;
}

export const TaskListView = ({ tasks, onTaskClick }: TaskListViewProps) => {
  const queryClient = useQueryClient();

  const priorityColors = {
    Low: 'primary',
    Medium: 'warning',
    High: 'destructive',
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
    },
  });

  return (
    <div className="glass rounded-3xl border border-white/5 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/5 bg-white/[0.02]">
            <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Task</th>
            <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Status</th>
            <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Priority</th>
            <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Due Date</th>
            <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {tasks.map((task) => (
            <tr 
              key={task._id} 
              onClick={() => onTaskClick(task)}
              className="hover:bg-white/[0.02] transition-colors cursor-pointer group"
            >
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">{task.title}</span>
                  <span className="text-xs text-muted-foreground line-clamp-1">{task.description}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <Badge variant="secondary" className="text-[10px] uppercase font-bold">
                  {task.status}
                </Badge>
              </td>
              <td className="px-6 py-4">
                <Badge variant={priorityColors[task.priority as keyof typeof priorityColors] as any}>
                  {task.priority}
                </Badge>
              </td>
              <td className="px-6 py-4 text-xs text-muted-foreground font-medium">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if(confirm('Delete?')) deleteMutation.mutate(task._id);
                    }}
                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-white transition-colors">
                    <MoreHorizontal size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {tasks.length === 0 && (
        <div className="p-12 text-center text-muted-foreground">No tasks found.</div>
      )}
    </div>
  );
};
