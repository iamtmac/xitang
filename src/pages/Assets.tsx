import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Asset } from '../types';
import { DataGrid } from '../components/ui/DataGrid';
import { Plus, Search, Filter, X } from 'lucide-react';

export const Assets: React.FC = () => {
  const [activeTab, setActiveTab] = useState('registration');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const tabs = [
    { id: 'registration', name: '资产登记' },
    { id: 'lease', name: '租赁管理' },
    { id: 'utilities', name: '水电管理' },
    { id: 'valuation', name: '资产评估' },
    { id: 'contract', name: '合同管理' },
    { id: 'approval', name: '审批管理' },
    { id: 'finance', name: '财务对接' },
  ];

  const collectionMap: Record<string, string> = {
    registration: 'assets',
    lease: 'leases',
    utilities: 'utilities',
    valuation: 'valuations',
    contract: 'contracts',
    approval: 'approvals',
    finance: 'finance'
  };

  useEffect(() => {
    setLoading(true);
    const unsub = onSnapshot(collection(db, collectionMap[activeTab]), (snapshot) => {
      setData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionMap[activeTab]);
    });
    return unsub;
  }, [activeTab]);

  const columnsMap: Record<string, any[]> = {
    registration: [
      { header: '名称', accessor: 'name' },
      { header: '类型', accessor: (item: any) => {
        const types: Record<string, string> = { factory: '厂房', building: '楼宇', shop: '商铺', residential: '住宅' };
        return types[item.type] || item.type;
      }},
      { header: '位置', accessor: 'location' },
      { header: '面积', accessor: (item: any) => `${item.area} m²` },
      { header: '状态', accessor: (item: any) => (
        <span className={cn(
          "px-2 py-0.5 text-[10px] rounded-full font-medium",
          item.status === 'vacant' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
        )}>
          {item.status === 'vacant' ? '空置' : '已租'}
        </span>
      )}
    ],
    lease: [
      { header: '承租方', accessor: 'tenantName' },
      { header: '起止日期', accessor: (item: any) => `${item.startDate} 至 ${item.endDate}` },
      { header: '年租金', accessor: (item: any) => `¥${item.amount?.toLocaleString()}` },
      { header: '合同状态', accessor: 'status' }
    ],
    utilities: [
      { header: '资产名称', accessor: 'assetName' },
      { header: '费用类型', accessor: (item: any) => item.type === 'electricity' ? '电费' : '水费' },
      { header: '账期', accessor: 'billingPeriod' },
      { header: '读数', accessor: 'reading' },
      { header: '金额', accessor: (item: any) => `¥${item.amount?.toLocaleString()}` },
      { header: '状态', accessor: (item: any) => (
        <span className={cn("px-2 py-0.5 text-[10px] rounded-full", item.status === 'paid' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
          {item.status === 'paid' ? '已缴' : '欠费'}
        </span>
      )}
    ],
    valuation: [
      { header: '资产名称', accessor: 'assetName' },
      { header: '评估方法', accessor: 'method' },
      { header: '评估价值', accessor: (item: any) => `¥${(item.value / 10000).toFixed(2)}万` },
      { header: '评估时间', accessor: 'reportDate' },
      { header: '评估机构', accessor: 'agency' }
    ],
    contract: [
      { header: '合同标题', accessor: 'title' },
      { header: '相关方', accessor: 'tenant' },
      { header: '到期日', accessor: 'expiryDate' },
      { header: '提醒状态', accessor: (item: any) => (
        <span className={cn(
          "px-2 py-0.5 text-[10px] rounded-full",
          item.status.includes('内到期') ? "bg-red-100 text-red-700 animate-pulse" : "bg-slate-100 text-slate-700"
        )}>
          {item.status}
        </span>
      )}
    ],
    approval: [
      { header: '事务标题', accessor: 'title' },
      { header: '申请人', accessor: 'applicant' },
      { header: '状态', accessor: 'status' },
      { header: '进度', accessor: (item: any) => (
        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="bg-brand-blue h-full" style={{ width: `${item.progress}%` }}></div>
        </div>
      )}
    ],
    finance: [
      { header: '事项', accessor: 'item' },
      { header: '对应单位', accessor: 'partner' },
      { header: '金额', accessor: (item: any) => `¥${item.amount?.toLocaleString()}` },
      { header: '类型', accessor: 'type' },
      { header: '确认状态', accessor: 'status' }
    ]
  };

  const filteredData = data.filter(item => 
    Object.values(item).some(val => 
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic tracking-tight">资产业务中枢</h1>
          <p className="text-xs font-mono uppercase opacity-50 mt-1">嘉善西塘国资资产全生命周期管理</p>
        </div>
        <div className="flex gap-2">
          <button 
            className="flex items-center gap-2 px-4 py-2 text-xs font-mono border border-[#141414]/10 hover:bg-[#f0f0f0]"
            onClick={() => alert('已生成本页数据报表 (CSV)')}
          >
            <span>导出报表</span>
          </button>
          <button 
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 text-sm font-mono hover:bg-[#2A2A2A] transition-colors"
          >
            <Plus size={16} />
            <span>新增登记</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-6 py-4 text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border-b-2",
              activeTab === tab.id ? "border-[#141414] text-[#141414]" : "border-transparent text-slate-400 hover:text-slate-600"
            )}
          >
            {tab.name}
          </button>
        ))}
      </div>

      <div className="flex gap-4 items-center bg-white border border-[#141414]/10 p-4 shadow-sm">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" />
          <input 
            type="text" 
            placeholder="多维度快速搜索（租客、资产、合同编号等）..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm font-mono bg-[#f8f8f8] border-none focus:ring-1 focus:ring-[#141414] outline-none"
          />
        </div>
      </div>

      <DataGrid 
        isLoading={loading}
        columns={columnsMap[activeTab] || []}
        data={filteredData}
      />

      {/* Add Entry Modal (Simplified for demo) */}
      {showAdd && (
        <div className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg border border-[#141414]/10 shadow-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-serif italic">新增业务登记</h3>
              <button onClick={() => setShowAdd(false)} className="opacity-40 hover:opacity-100 transition-opacity">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-6">当前模块：{tabs.find(t => t.id === activeTab)?.name}</p>
            <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center">
               <p className="text-xs text-slate-400">请选择 Excel 文件批量导入或点击下方按钮手动输入</p>
               <button className="mt-4 px-6 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200">批量导入资产</button>
            </div>
            <button 
              onClick={() => setShowAdd(false)}
              className="w-full mt-6 bg-[#141414] text-white py-4 text-sm font-black uppercase hover:bg-[#2A2A2A] transition-colors"
            >
              完成登记
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
