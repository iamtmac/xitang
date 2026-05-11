import React, { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Project, Debt, TradeRecord, Meeting } from '../types';
import { DataGrid } from '../components/ui/DataGrid';

// --- Generic Module Page ---
const ModulePage: React.FC<{ 
  title: string, 
  subtitle: string, 
  collectionName: string, 
  columns: any[] 
}> = ({ title, subtitle, collectionName, columns }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, collectionName), (snapshot) => {
      setData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return unsub;
  }, [collectionName]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif italic tracking-tight">{title}</h1>
        <p className="text-xs font-mono uppercase opacity-50 mt-1">{subtitle}</p>
      </div>
      <DataGrid isLoading={loading} columns={columns} data={data} />
    </div>
  );
};

export const Projects: React.FC = () => (
  <ModulePage 
    title="项目建设" 
    subtitle="Construction & Project Management" 
    collectionName="projects"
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
    columns={[
      { header: '会议标题', accessor: 'title' },
      { header: '类型', accessor: 'type' },
      { header: '时间', accessor: (item: any) => item.date?.replace('T', ' ').slice(0, 16) },
      { header: '地点', accessor: 'location' }
    ]}
  />
);
