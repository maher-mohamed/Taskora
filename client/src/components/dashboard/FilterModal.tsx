'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/store/useUIStore';
import { cn } from '@/lib/utils';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FilterModal = ({ isOpen, onClose }: FilterModalProps) => {
  const { filters, setFilters, resetFilters } = useUIStore();

  const categories = [
    { key: 'priority', label: 'Priority', options: ['High', 'Medium', 'Low'] },
    { key: 'status', label: 'Status', options: ['Todo', 'In Progress', 'Done'] },
  ];

  const toggleOption = (key: 'priority' | 'status', option: string) => {
    const current = [...filters[key]];
    const index = current.indexOf(option);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(option);
    }
    setFilters({ ...filters, [key]: current });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filter Tasks">
      <div className="space-y-8">
        {categories.map((cat) => (
          <div key={cat.label} className="space-y-4">
            <h4 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">{cat.label}</h4>
            <div className="flex flex-wrap gap-2">
              {cat.options.map((opt) => {
                const isActive = filters[cat.key as 'priority' | 'status'].includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => toggleOption(cat.key as any, opt)}
                    className={cn(
                      "px-5 py-2.5 rounded-2xl text-xs font-bold transition-all border",
                      isActive 
                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                        : "bg-white/5 border-white/5 text-muted-foreground hover:border-white/20"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        
        <div className="flex gap-4 pt-6 border-t border-white/5">
          <Button variant="outline" className="flex-1 rounded-2xl" onClick={resetFilters}>Reset All</Button>
          <Button className="flex-1 rounded-2xl shadow-xl shadow-primary/20" onClick={onClose}>Apply Filters</Button>
        </div>
      </div>
    </Modal>
  );
};
