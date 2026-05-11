import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Project, Debt, TradeRecord, Meeting } from '../types';
import { DataGrid } from '../components/ui/DataGrid';
import { Plus, X } from 'lucide-react';

// --- Generic Module Page ---
const ModulePage: React.FC<{ 
  title: string, 
  subtitle: string, 
  collectionName: string, 
  columns: any[],
  initialForm: any
}> = ({ title, subtitle, collectionName, columns, initialForm }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, collectionName), (snapshot) => {
      setData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return unsub;
  }, [collectionName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, collectionName), {
        ...form,
        createdAt: new Date().toISOString()
      });
      setShowAdd(false);
      setForm(initialForm);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic tracking-tight">{title}</h1>
          <p className="text-xs font-mono uppercase opacity-50 mt-1">{subtitle}</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 text-sm font-mono hover:bg-[#2A2A2A] transition-colors"
        >
          <Plus size={16} />
          <span>新增记录</span>
        </button>
      </div>

      <DataGrid isLoading={loading} columns={columns} data={data} />

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg border border-[#141414]/10 shadow-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-serif italic">新增{title}</h3>
              <button onClick={() => setShowAdd(false)} className="opacity-40 hover:opacity-100 transition-opacity">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {Object.keys(initialForm).map(key => {
                  const labels: Record<string, string> = {
                    projectName: '项目名称', stage: '建设阶段', investment: '投资规模 (元)', progress: '当前进度 (%)', startDate: '开工日期',
                    type: '业务类型', amount: '合同金额 (元)', interestRate: '执行利率 (%)', repaymentDate: '到期兑付日',
                    category: '品类', productName: '规格型号', quantity: '贸易数量', unitPrice: '成交单价 (元)', totalAmount: '结算总额 (元)', date: '交易日期',
                    title: '会议标题', date_meeting: '会议时间', location: '会议地点', agenda: '核心议题'
                  };
                  return (
                    <div key={key} className={key === 'title' || key === 'projectName' || key === 'productName' ? 'col-span-2' : ''}>
                      <label className="block text-[10px] font-mono uppercase opacity-40 mb-1">{labels[key] || key}</label>
                      <input 
                        type={typeof initialForm[key] === 'number' ? 'number' : 'text'}
                        className="w-full bg-[#f8f8f8] border-none p-3 text-sm font-mono focus:ring-1 focus:ring-[#141414] outline-none"
                        value={form[key]}
                        onChange={e => setForm({ ...form, [key]: e.target.type === 'number' ? Number(e.target.value) : e.target.value })}
                        required
                      />
                    </div>
                  );
                })}
              </div>
              <button 
                type="submit"
                className="w-full bg-[#141414] text-white py-4 text-sm font-black uppercase tracking-widest hover:bg-[#2A2A2A] transition-colors"
              >
                保存记录
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const Projects: React.FC = () => (
  <ModulePage 
    title="项目建设" 
    subtitle="Construction & Project Management" 
    collectionName="projects"
    initialForm={{ projectName: '', stage: 'planning', investment: 0, progress: 0, startDate: '' }}
    columns={[
      { header: '项目名称', accessor: 'projectName' },
      { header: '阶段', accessor: 'stage' },
      { header: '投资规模', accessor: (item: any) => `¥${item.investment?.toLocaleString()}` },
      { header: '进度', accessor: (item: any) => `${item.progress}%` },
      { header: '开始日期', accessor: (item: any) => item.startDate?.split('T')[0] }
    ]}
  />
);

export const Investment: React.FC = () => (
  <ModulePage 
    title="投资管理" 
    subtitle="Debt & Financial Management" 
    collectionName="debts"
    initialForm={{ type: 'loan', amount: 0, interestRate: 0, repaymentDate: '' }}
    columns={[
      { header: '债务类型', accessor: 'type' },
      { header: '金额', accessor: (item: any) => `¥${item.amount?.toLocaleString()}` },
      { header: '利率', accessor: (item: any) => `${item.interestRate}%` },
      { header: '兑付日期', accessor: (item: any) => item.repaymentDate?.split('T')[0] }
    ]}
  />
);

export const SupplyChain: React.FC = () => (
  <ModulePage 
    title="供应链管理" 
    subtitle="Aluminum & Steel Trading Ledger" 
    collectionName="trades"
    initialForm={{ category: 'aluminum', type: 'purchase', productName: '', quantity: 0, unitPrice: 0, totalAmount: 0, date: '' }}
    columns={[
      { header: '品类', accessor: 'category' },
      { header: '类型', accessor: 'type' },
      { header: '品名', accessor: 'productName' },
      { header: '数量', accessor: 'quantity' },
      { header: '单价', accessor: (item: any) => `¥${item.unitPrice?.toLocaleString()}` },
      { header: '总金额', accessor: (item: any) => `¥${item.totalAmount?.toLocaleString()}` },
      { header: '日期', accessor: (item: any) => item.date?.split('T')[0] }
    ]}
  />
);

export const Office: React.FC = () => (
  <ModulePage 
    title="办公管理" 
    subtitle="Meetings & Office Administration" 
    collectionName="meetings"
    initialForm={{ title: '', type: 'monthly', date: '', location: '', agenda: '' }}
    columns={[
      { header: '会议标题', accessor: 'title' },
      { header: '类型', accessor: 'type' },
      { header: '时间', accessor: (item: any) => item.date?.replace('T', ' ').slice(0, 16) },
      { header: '地点', accessor: 'location' }
    ]}
  />
);
