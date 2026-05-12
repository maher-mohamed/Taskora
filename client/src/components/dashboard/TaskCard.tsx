'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Draggable } from '@hello-pangea/dnd';
import { Badge } from '@/components/ui/Badge';
import { Calendar, MoreHorizontal, User, Trash2, Edit2, Copy, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { taskService } from '@/services/task.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import Link from 'next/link';

interface TaskCardProps {
  task: {
    _id: string;
    title: string;
    description?: string;
    priority: 'Low' | 'Medium' | 'High';
    dueDate?: string;
    assignedTo?: any;
    status: string;
  };
  index: number;
  onEdit: (task: any) => void;
}

export const TaskCard = React.memo(({ task, index, onEdit }: TaskCardProps) => {
  const queryClient = useQueryClient();
  const priorityColors = {
    Low: 'primary',
    Medium: 'warning',
    High: 'destructive',
  };

  const deleteMutation = useMutation({
    mutationFn: () => taskService.deleteTask(task._id),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: () => {
      const { _id, createdAt, updatedAt, ...rest } = task;
      return taskService.createTask({
        ...rest,
        title: `${rest.title} (Copy)`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
    },
  });

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            "transition-all outline-none",
            snapshot.isDragging && "scale-105 z-50"
          )}
        >
          <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "glass p-4 rounded-xl border border-white/5 hover:border-white/10 space-y-3 group",
              snapshot.isDragging && "border-primary/50 shadow-2xl shadow-primary/20"
            )}
          >
            <div className="flex items-center justify-between">
              <Badge variant={priorityColors[task.priority as keyof typeof priorityColors] as any}>
                {task.priority}
              </Badge>
              
              <Dropdown trigger={
                <div className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-white transition-colors">
                  <MoreHorizontal size={14} />
                </div>
              }>
                <DropdownItem onClick={() => onEdit(task)}>
                  <Edit2 size={14} />
                  <span>Quick Edit</span>
                </DropdownItem>
                <Link href={`/dashboard/tasks/${task._id}`}>
                  <DropdownItem>
                    <ExternalLink size={14} />
                    <span>View Full Page</span>
                  </DropdownItem>
                </Link>
                <DropdownItem onClick={() => duplicateMutation.mutate()}>
                  <Copy size={14} />
                  <span>{duplicateMutation.isLoading ? 'Duplicating...' : 'Duplicate'}</span>
                </DropdownItem>
                <div className="h-px bg-white/5 my-1" />
                <DropdownItem variant="destructive" onClick={() => {
                  if(confirm('Delete this task?')) deleteMutation.mutate();
                }}>
                  <Trash2 size={14} />
                  <span>Delete Task</span>
                </DropdownItem>
              </Dropdown>
            </div>

            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-white leading-tight">
                {task.title}
              </h4>
              {task.description && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {task.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar size={12} />
                <span className="text-[10px] font-medium">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                </span>
              </div>
              
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-primary/20 border border-background flex items-center justify-center overflow-hidden">
                  <User size={12} className="text-primary" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </Draggable>
  );
});

TaskCard.displayName = 'TaskCard';
