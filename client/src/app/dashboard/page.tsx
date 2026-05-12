'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  Clock,
  ArrowUpRight,
  MoreVertical
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const data = [
  { name: 'Mon', completed: 40, active: 24 },
  { name: 'Tue', completed: 30, active: 13 },
  { name: 'Wed', completed: 20, active: 98 },
  { name: 'Thu', completed: 27, active: 39 },
  { name: 'Fri', completed: 18, active: 48 },
  { name: 'Sat', completed: 23, active: 38 },
  { name: 'Sun', completed: 34, active: 43 },
];

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass p-6 rounded-2xl space-y-4 border border-white/5 hover:border-white/10 transition-colors"
  >
    <div className="flex items-center justify-between">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
      </div>
      <div className="flex items-center gap-1 text-emerald-400 text-sm font-medium">
        <span>{trend}</span>
        <ArrowUpRight size={14} />
      </div>
    </div>
    <div>
      <p className="text-muted-foreground text-sm font-medium">{title}</p>
      <h3 className="text-3xl font-bold text-white mt-1">{value}</h3>
    </div>
  </motion.div>
);

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-white">Project Overview</h1>
        <p className="text-muted-foreground">Welcome back, Alex. Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Tasks" 
          value="128" 
          icon={CheckCircle2} 
          trend="+12%" 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Active Projects" 
          value="12" 
          icon={TrendingUp} 
          trend="+4%" 
          color="bg-purple-500" 
        />
        <StatCard 
          title="Team Members" 
          value="48" 
          icon={Users} 
          trend="+2" 
          color="bg-pink-500" 
        />
        <StatCard 
          title="Hours Logged" 
          value="1,240" 
          icon={Clock} 
          trend="+18%" 
          color="bg-orange-500" 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass p-8 rounded-3xl border border-white/5 h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-white">Productivity Trends</h3>
              <p className="text-sm text-muted-foreground">Task completion vs Active tasks</p>
            </div>
            <button className="p-2 rounded-lg hover:bg-white/5">
              <MoreVertical size={20} className="text-muted-foreground" />
            </button>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="completed" stroke="#3b82f6" fillOpacity={1} fill="url(#colorComp)" />
                <Area type="monotone" dataKey="active" stroke="#a855f7" fillOpacity={0} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/5 flex flex-col">
          <h3 className="text-xl font-bold text-white mb-6">Recent Activities</h3>
          <div className="space-y-6 flex-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="text-sm text-white font-medium">
                    <span className="text-primary">Sarah Miller</span> moved <span className="text-white font-semibold">Design System</span> to Done
                  </p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-3 rounded-xl border border-white/5 hover:bg-white/5 transition-colors text-sm font-medium mt-6">
            View All Logs
          </button>
        </div>
      </div>
    </div>
  );
}
