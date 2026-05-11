import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Asset } from '../types';
import { DataGrid } from '../components/ui/DataGrid';
import { Plus, Search, Filter, X } from 'lucide-react';

export const Assets: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    type: 'factory',
    location: '',
    floor: '',
    roomNumber: '',
    status: 'vacant',
    area: 0,
    description: ''
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'assets'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Asset));
      setAssets(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'assets');
    });
    return unsub;
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'assets'), {
        ...form,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setShowAdd(false);
      setForm({
        name: '',
        type: 'factory',
        location: '',
        floor: '',
        roomNumber: '',
        status: 'vacant',
        area: 0,
        description: ''
      });
    } catch (e) {
      console.error(e);
    }
  };

  const filteredAssets = assets.filter(a => 
    a.name?.toLowerCase().includes(search.toLowerCase()) || 
    a.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic tracking-tight">资产管理</h1>
          <p className="text-xs font-mono uppercase opacity-50 mt-1">State-owned asset inventory</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 text-sm font-mono hover:bg-[#2A2A2A] transition-colors"
        >
          <Plus size={16} />
          <span>登记新资产</span>
        </button>
      </div>

      <div className="flex gap-4 items-center bg-white border border-[#141414]/10 p-4 shadow-sm">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" />
          <input 
            type="text" 
            placeholder="搜索资产名称、位置..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm font-mono bg-[#f8f8f8] border-none focus:ring-1 focus:ring-[#141414] outline-none"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-xs font-mono border border-[#141414]/10 hover:bg-[#f0f0f0]">
          <Filter size={14} />
          <span>筛选</span>
        </button>
      </div>

      <DataGrid 
        isLoading={loading}
        columns={[
          { header: '编号', accessor: (item) => item.id.slice(0, 8), className: 'text-[10px] opacity-40' },
          { header: '名称', accessor: 'name' },
          { header: '类型', accessor: (item) => {
            const types: Record<string, string> = {
              factory: '厂房', building: '楼宇', shop: '商铺', residential: '住宅', sublease: '转租资产'
            };
            return types[item.type] || item.type;
          } },
          { header: '位置', accessor: 'location' },
          { header: '面积', accessor: (item) => `${item.area} m²` },
          { header: '状态', accessor: (item) => (
            <span className={cn(
              "px-2 py-0.5 text-[10px] rounded-full uppercase font-medium",
              item.status === 'vacant' ? "bg-green-100 text-green-700" : 
              item.status === 'leased' ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"
            )}>
              {item.status === 'vacant' ? '空置' : item.status === 'leased' ? '已租' : '维修'}
            </span>
          ) }
        ]}
        data={filteredAssets}
      />

      {/* Add Asset Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg border border-[#141414]/10 shadow-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-serif italic">登记新资产</h3>
              <button onClick={() => setShowAdd(false)} className="opacity-40 hover:opacity-100 transition-opacity">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] font-mono uppercase opacity-40 mb-1">资产名称</label>
                  <input 
                    type="text" 
                    className="w-full bg-[#f8f8f8] border-none p-3 text-sm font-mono focus:ring-1 focus:ring-[#141414] outline-none"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase opacity-40 mb-1">类型</label>
                  <select 
                    className="w-full bg-[#f8f8f8] border-none p-3 text-sm font-mono focus:ring-1 focus:ring-[#141414] outline-none appearance-none"
                    value={form.type}
                    onChange={e => setForm({ ...form, type: e.target.value as any })}
                  >
                    <option value="factory">厂房</option>
                    <option value="building">楼宇</option>
                    <option value="shop">商铺</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase opacity-40 mb-1">面积 (m²)</label>
                  <input 
                    type="number" 
                    className="w-full bg-[#f8f8f8] border-none p-3 text-sm font-mono focus:ring-1 focus:ring-[#141414] outline-none"
                    value={form.area}
                    onChange={e => setForm({ ...form, area: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-mono uppercase opacity-40 mb-1">详细位置</label>
                  <input 
                    type="text" 
                    className="w-full bg-[#f8f8f8] border-none p-3 text-sm font-mono focus:ring-1 focus:ring-[#141414] outline-none"
                    value={form.location}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                    required
                  />
                </div>
              </div>
              <button 
                type="submit"
                className="w-full bg-[#141414] text-white py-4 text-sm font-black uppercase tracking-widest hover:bg-[#2A2A2A] transition-colors"
              >
                确认登记
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
