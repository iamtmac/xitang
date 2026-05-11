import React from 'react';
import { loginWithGoogle } from '../firebase';
import { motion } from 'motion/react';
import { Building2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-bg-slate flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white border border-slate-200 p-12 rounded-[2.5rem] shadow-2xl space-y-10"
      >
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 bg-brand-blue rounded-3xl flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-blue-200">XT</div>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">西塘实业资产平台</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] mt-1">State Assets Management</p>
          </div>
        </div>

        <div className="space-y-8">
          <button 
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white py-4 px-6 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 group"
          >
            <span className="font-bold text-sm tracking-wide">使用 Google 账号验证登录</span>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="flex-1 h-[1px] bg-slate-100" />
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Security Protocol</span>
            <div className="flex-1 h-[1px] bg-slate-100" />
          </div>
          
          <p className="text-[10px] text-center text-slate-400 leading-relaxed font-medium uppercase tracking-tight px-4">
            访问此平台即表示您同意遵守国资管理条例及系统安全审计协议。
          </p>
        </div>
      </motion.div>
    </div>
  );
};
