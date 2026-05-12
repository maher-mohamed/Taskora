'use client';

import React, { useState } from 'react';
import { KanbanBoard } from '@/components/dashboard/KanbanBoard';
import { TaskListView } from '@/components/dashboard/TaskListView';
import { Button } from '@/components/ui/Button';
import { FilterModal } from '@/components/dashboard/FilterModal';
import { CreateTaskModal } from '@/components/dashboard/CreateTaskModal';
import { EditTaskModal } from '@/components/dashboard/EditTaskModal';
import { LayoutGrid, List, Filter, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { taskService } from '@/services/task.service';
import { useUIStore } from '@/store/useUIStore';

export default function TasksPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const { filters, searchQuery } = useUIStore();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.getTasks(),
  });

  const filteredTasks = React.useMemo(() => {
    return tasks.filter((task: any) => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (task.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = filters.priority.length === 0 || filters.priority.includes(task.priority);
      const matchesStatus = filters.status.length === 0 || filters.status.includes(task.status);
      
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [tasks, searchQuery, filters]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter">Tasks Dashboard</h1>
          <p className="text-muted-foreground font-medium">Manage, track, and organize your work.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
            <button 
              onClick={() => setView('grid')}
              className={`p-2 rounded-xl transition-all ${view === 'grid' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:text-white'}`}
            >
              <LayoutGrid size={20} />
            </button>
            <button 
              onClick={() => setView('list')}
              className={`p-2 rounded-xl transition-all ${view === 'list' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:text-white'}`}
            >
              <List size={20} />
            </button>
          </div>
          <Button variant="outline" className="gap-2 rounded-2xl border-white/10" onClick={() => setIsFilterOpen(true)}>
            <Filter size={18} />
            <span className="hidden sm:inline">Filters</span>
          </Button>
          <Button className="gap-2 rounded-2xl shadow-xl shadow-primary/20" onClick={() => setIsCreateOpen(true)}>
            <Plus size={18} />
            <span className="hidden sm:inline">New Task</span>
          </Button>
        </div>
      </div>

      <FilterModal isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)} />
      <CreateTaskModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <EditTaskModal 
        isOpen={!!selectedTask} 
        onClose={() => setSelectedTask(null)} 
        task={selectedTask} 
      />

      {view === 'grid' ? (
        <KanbanBoard />
      ) : (
        <TaskListView tasks={filteredTasks} onTaskClick={setSelectedTask} />
      )}
    </div>
  );
}
