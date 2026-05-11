import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Asset } from '../types';
import { DataGrid } from '../components/ui/DataGrid';
import { Plus, Search, Filter } from 'lucide-react';

export const Assets: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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

  const addSampleAsset = async () => {
    try {
      await addDoc(collection(db, 'assets'), {
        name: `新厂房 ${assets.length + 1}`,
        type: 'factory',
        location: '西塘工业园',
        floor: '1',
        roomNumber: 'A101',
        status: 'vacant',
        area: 500,
        description: '自动生成的测试资产',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (e) {
      console.error(e);
    }
  };

  const filteredAssets = assets.filter(a => 
    a.name.includes(search) || a.location.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic tracking-tight">资产管理</h1>
          <p className="text-xs font-mono uppercase opacity-50 mt-1">State-owned asset inventory</p>
        </div>
        <button 
          onClick={addSampleAsset}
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
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
