import React, { useEffect, useState } from 'react';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Asset, Project, Debt } from '../types';
import { DataGrid } from '../components/ui/DataGrid';
import { Building2, HardHat, TrendingDown, Clock, Sparkles, Database } from 'lucide-react';
import { seedDatabase } from '../lib/seed';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    assetsCount: 0,
    activeProjects: 0,
    totalDebt: 0,
    upcomingMeetings: 0
  });
  const [recentLeases, setRecentLeases] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      // Auto-seed if empty
      const assetsCheck = await getDocs(collection(db, 'assets'));
      if (assetsCheck.empty) {
        await seedDatabase();
      }

      const assets = await getDocs(collection(db, 'assets'));
      const projects = await getDocs(collection(db, 'projects'));
      const debts = await getDocs(collection(db, 'debts'));
      const leases = await getDocs(query(collection(db, 'leases'), limit(5)));

      let debtSum = 0;
      debts.forEach(d => debtSum += (d.data().amount || 0));

      setStats({
        assetsCount: assets.size,
        activeProjects: projects.docs.filter(p => p.data().stage !== 'completed').length,
        totalDebt: debtSum,
        upcomingMeetings: 2 // Sample
      });

      setRecentLeases(leases.docs.map(d => ({ id: d.id, ...d.data() })));
    };

    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-12 grid-rows-6 gap-6 h-full min-h-[850px]">
      {/* Row 1: Key Stats */}
      <div className="col-span-3 row-span-1 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">总资产规模</div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900">¥128.4</span>
          <span className="text-sm font-medium text-slate-500">亿</span>
        </div>
        <div className="text-[10px] font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full self-start">同比 +4.2%</div>
      </div>

      <div className="col-span-3 row-span-1 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">在建工程项目</div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900">{stats.activeProjects}</span>
          <span className="text-sm font-medium text-slate-500">个任务中</span>
        </div>
        <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full self-start">8个处于验收阶段</div>
      </div>

      <div className="col-span-3 row-span-1 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">债务余额</div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900">¥{(stats.totalDebt / 10000).toFixed(1)}</span>
          <span className="text-sm font-medium text-slate-500">万元</span>
        </div>
        <div className="text-[10px] font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full self-start">下月需兑付 ¥1.2亿</div>
      </div>

      <div className="col-span-3 row-span-1 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">资产健康度</div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900">96.8</span>
          <span className="text-sm font-medium text-slate-500">%</span>
        </div>
        <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full self-start">系统运行良好</div>
      </div>

      {/* Main Content Area: AI Chat & Recent Leases */}
      <div className="col-span-8 row-span-3 bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">智能问数中心</h2>
            <p className="text-sm text-slate-500 mt-1">基于自然语言的资产数据动态查询系统</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-slate-50 rounded-lg text-[10px] font-bold text-slate-400 border border-slate-100"># 资产分布</span>
            <span className="px-3 py-1 bg-slate-50 rounded-lg text-[10px] font-bold text-slate-400 border border-slate-100"># 投资收益</span>
          </div>
        </div>
        
        <div className="flex-1 bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-6 flex flex-col justify-center items-center text-center space-y-4">
          <div className="w-16 h-16 bg-blue-100 text-brand-blue rounded-full flex items-center justify-center mb-2">
            <Sparkles size={32} />
          </div>
          <p className="text-sm font-bold text-slate-900">欢迎使用 AI 智能问数助手</p>
          <p className="text-xs text-slate-500 max-w-sm">您可以输入“统计西塘镇资产总面积”或“查询年度还款计划”，系统将自动解析全量业务数据。建议从资产登记开始您的操作。</p>
          <button className="px-6 py-2 bg-brand-blue text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-200">立即开始查询</button>
        </div>
      </div>

      {/* Side Column: Alerts */}
      <div className="col-span-4 row-span-3 bg-white rounded-[2rem] border border-slate-200 p-6 flex flex-col shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-900">实时预警中心</h3>
          <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">5 个事项</span>
        </div>
        <div className="space-y-4 flex-1">
          <AlertItem 
            type="error" 
            title="租赁到期预警" 
            content="西塘纽扣配件公司租赁合同将于3个月后到期，请及时跟进续签。" 
          />
          <AlertItem 
            type="warning" 
            title="债务兑付提醒" 
            content="嘉善分行商业贷款 (L-029) 需在下月15日兑付本息。" 
          />
          <AlertItem 
            type="info" 
            title="工程延期风险" 
            content="西塘智造港2期项目有3项整改任务已超出系统设定时限。" 
          />
          <AlertItem 
            type="neutral" 
            title="今日会议待办" 
            content="14:00 实业大厦A302 - 议题：Q2季度资产核对专题会。" 
          />
        </div>
      </div>

      {/* Bottom Insights */}
      <div className="col-span-4 row-span-2 bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full -mr-16 -mt-16 blur-3xl transition-all group-hover:bg-blue-500/30"></div>
        <div className="flex justify-between items-start mb-6">
          <h3 className="font-bold">贸易实时看板</h3>
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">实时数据</span>
        </div>
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-2">
            <div className="text-[10px] text-slate-400 uppercase font-bold">铝锭库存总量</div>
            <div className="text-2xl font-mono tracking-tighter">1,240.5 t</div>
          </div>
          <div className="space-y-2">
            <div className="text-[10px] text-slate-400 uppercase font-bold">钢材月均价格</div>
            <div className="text-2xl font-mono tracking-tighter text-green-400">¥4,120/t</div>
          </div>
          <div className="col-span-2 mt-4">
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="w-[70%] h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
            </div>
            <div className="flex justify-between text-[10px] mt-2 text-slate-500 font-medium">
              <span>当前库容率 70%</span>
              <span className="text-blue-400">核算中...</span>
            </div>
          </div>
        </div>
      </div>

      <div className="col-span-5 row-span-2 bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-900">核心资产状态图</h3>
          <div className="flex gap-1">
             <div className="w-2 h-2 rounded-full bg-slate-900"></div>
             <div className="w-2 h-2 rounded-full bg-slate-200"></div>
             <div className="w-2 h-2 rounded-full bg-slate-200"></div>
          </div>
        </div>
        <div className="space-y-4">
          <DataGrid 
            columns={[
              { header: '承租方', accessor: 'tenantName' },
              { header: '年租金', accessor: (item: any) => `¥${(item.amount / 10000).toFixed(1)}万` },
              { header: '合同状态', accessor: 'status', className: 'uppercase text-[9px] font-black' }
            ]}
            data={recentLeases.slice(0, 3)}
          />
        </div>
      </div>

      <div className="col-span-3 row-span-2 bg-white rounded-[2rem] border border-slate-200 p-8 flex flex-col justify-center items-center gap-4 text-center shadow-sm">
        <div className="w-20 h-20 rounded-3xl bg-blue-50 flex items-center justify-center rotate-3 group hover:rotate-0 transition-transform">
          <Clock size={40} className="text-brand-blue" />
        </div>
        <div>
          <span className="font-bold text-slate-900 block">数据报告订阅</span>
          <span className="text-[11px] text-slate-400 mt-1 block px-4">系统每周一自动发送资产简报至您的邮箱</span>
        </div>
        <button className="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.1em] hover:bg-slate-800 transition-colors">开启每周推送服务</button>
      </div>
    </div>
  );
};

const AlertItem: React.FC<{ type: string, title: string, content: string }> = ({ type, title, content }) => {
  const styles: any = {
    error: "bg-red-50 border-red-100 text-red-700",
    warning: "bg-orange-50 border-orange-100 text-orange-700",
    info: "bg-blue-50 border-blue-100 text-blue-700",
    neutral: "bg-slate-50 border-slate-100 text-slate-700"
  };
  
  return (
    <div className={`p-4 rounded-2xl border ${styles[type]} transition-transform hover:scale-[1.02]`}>
      <div className="text-xs font-black uppercase tracking-wider mb-1">{title}</div>
      <div className="text-[11px] opacity-80 leading-snug">{content}</div>
    </div>
  );
};

const StatCard: React.FC<{ title: string, value: string | number, icon: any, unit: string, trend: string }> = ({ title, value, icon: Icon, unit, trend }) => (
  <div className="bg-white border border-[#141414]/10 p-6 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div className="p-2 bg-[#f0f0f0]">
        <Icon size={20} className="text-[#141414]" />
      </div>
      <span className="text-[10px] font-mono text-green-600 uppercase font-medium">{trend}</span>
    </div>
    <div className="mt-4">
      <p className="text-[11px] font-mono uppercase opacity-50 tracking-widest">{title}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="text-3xl font-serif italic">{value}</span>
        <span className="text-xs font-mono opacity-50">{unit}</span>
      </div>
    </div>
  </div>
);

const Announcement: React.FC<{ date: string, title: string, content: string }> = ({ date, title, content }) => (
  <div className="space-y-1">
    <p className="text-[10px] font-mono opacity-40">{date}</p>
    <p className="text-sm font-medium">{title}</p>
    <p className="text-xs opacity-60 line-clamp-2">{content}</p>
  </div>
);
