import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

interface DataGridProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  isLoading?: boolean;
}

export function DataGrid<T>({ columns, data, onRowClick, isLoading }: DataGridProps<T>) {
  if (isLoading) {
    return (
      <div className="w-full h-64 flex items-center justify-center rounded-3xl border border-slate-200 bg-white/50 animate-pulse">
        <p className="text-xs uppercase tracking-widest font-bold text-slate-400">Loading data...</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="grid border-b border-slate-100 bg-slate-50/50" 
           style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
        {columns.map((col, idx) => (
          <div key={idx} className="px-6 py-4 text-left">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              {col.header}
            </span>
          </div>
        ))}
      </div>
      
      <div className="divide-y divide-slate-50">
        {data.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">No records found</p>
          </div>
        ) : (
          data.map((item: any, rowIdx) => (
            <div 
              key={item.id || rowIdx} 
              className={cn(
                "grid hover:bg-slate-50 transition-colors cursor-pointer group",
              )}
              onClick={() => onRowClick?.(item)}
              style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}
            >
              {columns.map((col, colIdx) => (
                <div key={colIdx} className={cn("px-6 py-4 text-sm text-slate-600 font-medium items-center flex", col.className)}>
                  {typeof col.accessor === 'function' 
                    ? col.accessor(item) 
                    : String(item[col.accessor] || '-')}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
