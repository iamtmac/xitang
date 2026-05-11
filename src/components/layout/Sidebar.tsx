import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  BarChart3, 
  Building2, 
  HardHat, 
  TrendingDown, 
  ShoppingCart, 
  Calendar, 
  Search,
  LayoutDashboard
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: '仪表盘', icon: LayoutDashboard, path: '/' },
  { name: '资产管理', icon: Building2, path: '/assets' },
  { name: '项目建设', icon: HardHat, path: '/projects' },
  { name: '投资管理', icon: TrendingDown, path: '/investment' },
  { name: '供应链管理', icon: ShoppingCart, path: '/supply-chain' },
  { name: '办公管理', icon: Calendar, path: '/office' },
  { name: '智能问数', icon: Search, path: '/ai-query' },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-white text-slate-600 flex flex-col h-screen sticky top-0 border-r border-slate-200">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-blue rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">XT</div>
        <div>
          <h1 className="font-bold text-slate-900 leading-none">西塘实业</h1>
          <p className="text-[10px] uppercase opacity-50 tracking-widest mt-1">Asset Platform</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-all rounded-xl",
              isActive 
                ? "bg-blue-50 text-brand-blue shadow-sm" 
                : "hover:bg-slate-50 text-slate-500 hover:text-slate-900"
            )}
          >
            <item.icon size={18} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-tight text-slate-500">System Online</span>
        </div>
      </div>
    </aside>
  );
};
