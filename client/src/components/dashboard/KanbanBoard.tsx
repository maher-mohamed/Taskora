'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { taskService } from '@/services/task.service';
import { TaskCard } from './TaskCard';
import { Plus, MoreHorizontal, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useUIStore } from '@/store/useUIStore';
import { cn } from '@/lib/utils';
import { EditTaskModal } from './EditTaskModal';
import { CreateTaskModal } from './CreateTaskModal';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { Button } from '@/components/ui/Button';

const COLUMNS = [
  { id: 'todo', title: 'To Do', status: 'Todo' },
  { id: 'in-progress', title: 'In Progress', status: 'In Progress' },
  { id: 'done', title: 'Completed', status: 'Done' },
];

const SkeletonCard = () => (
  <div className="glass p-4 rounded-xl border border-white/5 space-y-3 animate-pulse">
    <div className="flex justify-between">
      <div className="w-12 h-5 bg-white/5 rounded-full" />
      <div className="w-4 h-4 bg-white/5 rounded-lg" />
    </div>
    <div className="w-full h-4 bg-white/10 rounded-lg" />
    <div className="w-2/3 h-4 bg-white/5 rounded-lg" />
    <div className="flex justify-between pt-2">
      <div className="w-20 h-3 bg-white/5 rounded-lg" />
      <div className="w-6 h-6 bg-white/5 rounded-full" />
    </div>
  </div>
);

const Column = React.memo(({ title, tasks, status, onAddTask, onEdit, isLoading }: any) => {
  return (
    <div className="flex flex-col gap-6 min-w-[280px] sm:min-w-[320px] max-w-[350px]">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-white uppercase tracking-wider text-[10px] sm:text-xs">{title}</h3>
          {!isLoading && (
            <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-[10px]">
              {tasks.length}
            </Badge>
          )}
        </div>
        <button className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
          <MoreHorizontal size={16} />
        </button>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "flex flex-col gap-4 min-h-[500px] p-2 rounded-2xl transition-colors",
              snapshot.isDraggingOver && "bg-white/[0.02]"
            )}
          >
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
              </div>
            ) : (
              tasks.map((task: any, index: number) => (
                <TaskCard key={task._id} task={task} index={index} onEdit={onEdit} />
              ))
            )}
            {provided.placeholder}
            
            {!isLoading && (
              <button 
                onClick={() => onAddTask(status)}
                className="w-full py-4 rounded-2xl border-2 border-dashed border-white/5 hover:border-white/10 hover:bg-white/[0.02] transition-all flex items-center justify-center gap-2 text-muted-foreground group"
              >
                <Plus size={16} className="group-hover:text-primary transition-colors" />
                <span className="text-xs font-semibold">Add Task</span>
              </button>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
});

Column.displayName = 'Column';

export function KanbanBoard() {
  const queryClient = useQueryClient();
  const { searchQuery, filters } = useUIStore();
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [createWithStatus, setCreateWithStatus] = useState<string | null>(null);
  
  const { data: tasks = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.getTasks(),
    retry: 2,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: string }) => 
      taskService.updateTask(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
    },
  });

  const onDragEnd = (result: any) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;
    updateMutation.mutate({ id: draggableId, status: destination.droppableId });
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task: any) => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (task.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = filters.priority.length === 0 || filters.priority.includes(task.priority);
      const matchesStatus = filters.status.length === 0 || filters.status.includes(task.status);
      
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [tasks, searchQuery, filters]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 glass rounded-3xl border border-destructive/20 mx-4">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Connection Error</h3>
          <p className="text-sm text-muted-foreground max-w-xs">We're having trouble reaching the server. Please check your connection.</p>
        </div>
        <Button onClick={() => refetch()} className="gap-2 rounded-xl">
          <RefreshCw size={18} />
          <span>Try Again</span>
        </Button>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 lg:gap-8 overflow-x-auto pb-8 custom-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0">
        {COLUMNS.map((col) => (
          <div key={col.id} className="min-w-[280px] sm:min-w-[320px] max-w-[350px]">
            <Column 
              title={col.title}
              status={col.status}
              tasks={filteredTasks.filter((t: any) => t.status === col.status)}
              onAddTask={(status: string) => setCreateWithStatus(status)}
              onEdit={setSelectedTask}
              isLoading={isLoading}
            />
          </div>
        ))}
      </div>

      <EditTaskModal 
        isOpen={!!selectedTask} 
        onClose={() => setSelectedTask(null)} 
        task={selectedTask} 
      />

      {createWithStatus && (
        <CreateTaskModal 
          isOpen={!!createWithStatus} 
          onClose={() => setCreateWithStatus(null)}
        />
      )}
    </DragDropContext>
  );
}
