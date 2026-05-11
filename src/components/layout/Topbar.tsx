import React from 'react';
import { LogOut, User as UserIcon, Bell } from 'lucide-react';
import { auth, logout } from '../../firebase';
import { useAuth } from '../../lib/context/AuthContext';

export const Topbar: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 sticky top-0">
      <div>
        <h2 className="text-xs uppercase tracking-widest font-bold text-slate-400">系统仪表盘</h2>
      </div>
      
      <div className="flex items-center gap-6">
        <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
        
        <div className="flex items-center gap-4 pl-6 border-l border-slate-100">
          <div className="text-right leading-tight">
            <p className="text-sm font-bold text-slate-900">{user?.displayName || '系统管理员 (测试模式)'}</p>
            <p className="text-[10px] text-slate-500 font-medium">{user?.email || 'admin_test@xitangshiye.com.cn'}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm">
            <UserIcon size={18} />
          </div>
          {user && (
            <button 
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
              title="退出登录"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
