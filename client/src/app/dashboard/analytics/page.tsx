'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

import { useQuery } from '@tanstack/react-query';
import { taskService } from '@/services/task.service';
import { useMemo } from 'react';

export default function AnalyticsPage() {
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.getTasks(),
  });

  const taskStatusData = useMemo(() => {
    const counts = {
      Todo: tasks.filter((t: any) => t.status === 'Todo').length,
      'In Progress': tasks.filter((t: any) => t.status === 'In Progress').length,
      Done: tasks.filter((t: any) => t.status === 'Done').length,
    };
    
    const total = tasks.length || 1;
    return [
      { name: 'Completed', value: Math.round((counts.Done / total) * 100), color: '#3b82f6' },
      { name: 'In Progress', value: Math.round((counts['In Progress'] / total) * 100), color: '#a855f7' },
      { name: 'Todo', value: Math.round((counts.Todo / total) * 100), color: '#f43f5e' },
    ];
  }, [tasks]);

  if (isLoading) {
    return <div className="p-8 text-white animate-pulse">Calculating analytics...</div>;
  }
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Performance Analytics</h1>
        <p className="text-muted-foreground">Deep dive into team productivity and task trends.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Productivity Bar Chart */}
        <div className="glass p-8 rounded-3xl border border-white/5 h-[400px]">
          <h3 className="text-xl font-bold text-white mb-8">Monthly Productivity</h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="month" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="tasks" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status Pie Chart */}
        <div className="glass p-8 rounded-3xl border border-white/5 h-[400px]">
          <h3 className="text-xl font-bold text-white mb-8">Task Distribution</h3>
          <div className="h-[280px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskStatusData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-4 ml-8">
              {taskStatusData.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-white font-medium">{item.name}</span>
                  <span className="text-sm text-muted-foreground">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
