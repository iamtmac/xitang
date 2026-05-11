import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DataGrid } from '../components/ui/DataGrid';
import { Plus, Search, Filter, X, FileText, Settings, Users, AlertCircle, Home, CheckCircle2 } from 'lucide-react';

export const Projects: React.FC = () => {
  const [activeTab, setActiveTab] = useState('project_file');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const tabs = [
    { id: 'project_file', name: '项目管理', icon: Settings },
    { id: 'documents', name: '资料管理', icon: FileText },
    { id: 'changes', name: '变更管理', icon: AlertCircle },
    { id: 'participants', name: '参建单位', icon: Users },
    { id: 'reports', name: '工作报告', icon: CheckCircle2 },
    { id: 'rectification', name: '整改管理', icon: AlertCircle },
    { id: 'resettlement', name: '安置房', icon: Home },
  ];

  const collectionMap: Record<string, string> = {
    project_file: 'projects',
    documents: 'project_docs',
    changes: 'project_changes',
    participants: 'project_participants',
    reports: 'project_reports',
    rectification: 'project_rectifications',
    resettlement: 'project_resettlement'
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
    project_file: [
      { header: '项目名称', accessor: 'projectName' },
      { header: '当前阶段', accessor: (item: any) => {
        const stages: Record<string, string> = { planning: '立项', design: '设计', construction: '施工', inspection: '验收', completed: '竣工' };
        return stages[item.stage] || item.stage;
      }},
      { header: '投资规模', accessor: (item: any) => `¥${(item.investment / 1000000).toFixed(2)}M` },
      { header: '进度', accessor: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="bg-brand-blue h-full" style={{ width: `${item.progress}%` }}></div>
          </div>
          <span className="text-[10px] font-mono whitespace-nowrap">{item.progress}%</span>
        </div>
      )},
      { header: '开工日期', accessor: (item: any) => item.startDate?.split('T')[0] }
    ],
    documents: [
      { header: '项目', accessor: 'projectName' },
      { header: '文件名称', accessor: 'docName' },
      { header: '分类', accessor: 'category' },
      { header: '版本', accessor: (item: any) => (
        <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px]">
          {item.version}
        </span>
      )},
      { header: '上传日期', accessor: 'uploadDate' }
    ],
    changes: [
      { header: '项目', accessor: 'projectName' },
      { header: '变更类型', accessor: 'changeType' },
      { header: '变更原因', accessor: 'reason' },
      { header: '预计金额影响', accessor: (item: any) => (
        <span className={item.costImpact > 0 ? "text-red-500" : "text-green-500"}>
          {item.costImpact > 0 ? '+' : ''}{item.costImpact?.toLocaleString()}
        </span>
      )},
      { header: '状态', accessor: (item: any) => (
        <span className={cn(
          "px-2 py-0.5 text-[10px] rounded-full",
          item.status === '已审批' ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
        )}>
          {item.status}
        </span>
      )}
    ],
    participants: [
      { header: '单位名称', accessor: 'unitName' },
      { header: '角色', accessor: 'type' },
      { header: '联系人', accessor: 'contact' },
      { header: '电话', accessor: 'phone' },
      { header: '考核评分', accessor: (item: any) => (
        <div className="flex items-center gap-1">
          <span className="font-bold text-brand-blue">{item.score}</span>
          <span className="text-[10px] opacity-30">/ 100</span>
        </div>
      )}
    ],
    reports: [
      { header: '上报单位', accessor: 'unitName' },
      { header: '报告类型', accessor: 'reportType' },
      { header: '标题', accessor: 'title' },
      { header: '日期', accessor: 'reportDate' },
      { header: '状态', accessor: 'status' }
    ],
    rectification: [
      { header: '整改项目', accessor: 'title' },
      { header: '所属工程', accessor: 'project' },
      { header: '紧迫性', accessor: (item: any) => (
        <span className={cn(
          "px-2 py-0.5 text-[10px] rounded",
          item.urgency === '紧急' ? "bg-red-500 text-white" : "bg-slate-500 text-white"
        )}>
          {item.urgency}
        </span>
      )},
      { header: '整改截止', accessor: 'deadline' },
      { header: '当前状态', accessor: 'status' }
    ],
    resettlement: [
      { header: '房号', accessor: 'roomNumber' },
      { header: '面积', accessor: (item: any) => `${item.area} m²` },
      { header: '户型', accessor: 'layout' },
      { header: '租户/业主', accessor: 'tenant' },
      { header: '交付状态', accessor: (item: any) => (
        <span className={cn(
          "px-2 py-0.5 text-[10px] rounded-full",
          item.status === '已交付' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
        )}>
          {item.status}
        </span>
      )}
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
          <h1 className="text-3xl font-serif italic tracking-tight">项目工程中枢</h1>
          <p className="text-xs font-mono uppercase opacity-50 mt-1">嘉善西塘国资建设项目全生命周期管控</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'resettlement' && (
            <button className="flex items-center gap-2 px-4 py-2 text-xs font-mono bg-blue-600 text-white hover:bg-blue-700 transition-colors">
              <span>开始线上抽签</span>
            </button>
          )}
          <button 
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 text-sm font-mono hover:bg-[#2A2A2A] transition-colors"
          >
            <Plus size={16} />
            <span>新增记录</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar bg-white p-1 rounded-sm">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-6 py-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border-b-2",
                activeTab === tab.id ? "border-[#141414] text-[#141414]" : "border-transparent text-slate-400 hover:text-slate-600"
              )}
            >
              <Icon size={14} className={activeTab === tab.id ? "text-brand-blue" : "opacity-30"} />
              {tab.name}
            </button>
          );
        })}
      </div>

      <div className="flex gap-4 items-center bg-white border border-[#141414]/10 p-4 shadow-sm">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" />
          <input 
            type="text" 
            placeholder="搜索项目名称、变更单号、整改单位等关键字..." 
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

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg border border-[#141414]/10 shadow-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-serif italic">新增{tabs.find(t => t.id === activeTab)?.name}登记</h3>
              <button onClick={() => setShowAdd(false)} className="opacity-40 hover:opacity-100 transition-opacity">
                <X size={20} />
              </button>
            </div>
            <div className="p-12 border-2 border-dashed border-slate-200 rounded-xl text-center space-y-4">
               <FileText size={32} className="mx-auto text-slate-300" />
               <p className="text-xs text-slate-400">支持拖拽文件上传或批量导入 (Project/Excel)</p>
               <button className="px-6 py-2 bg-brand-blue/10 text-brand-blue rounded-lg text-xs font-bold hover:bg-brand-blue/20">上传资料文件</button>
            </div>
            <button 
              onClick={() => setShowAdd(false)}
              className="w-full mt-6 bg-[#141414] text-white py-4 text-sm font-black uppercase hover:bg-[#2A2A2A] transition-colors"
            >
              完成登记并同步到区块链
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
