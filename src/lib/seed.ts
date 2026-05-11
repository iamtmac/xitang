import { collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

const mockAssets = [
  { name: '西塘智造港A区厂房', type: 'factory', location: '西塘镇工业路1号', floor: '1-3', roomNumber: 'A-全栋', status: 'leased', area: 12500, description: '大型工业厂房', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { name: '实业大厦15楼办公区', type: 'building', location: '中心路88号', floor: '15', roomNumber: '1501-1508', status: 'vacant', area: 850, description: '高档写字楼', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { name: '祥和里临街商铺', type: 'shop', location: '西塘古镇入口', floor: '1', roomNumber: 'S-01', status: 'leased', area: 120, description: '核心景区商铺', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const mockLeases = [
  { assetId: 'sample_asset_1', tenantName: '嘉兴铝业有限公司', amount: 450000, startDate: '2024-01-01', endDate: '2026-12-31', status: 'active', createdAt: new Date().toISOString() },
  { assetId: 'sample_asset_2', tenantName: '华东外贸部', amount: 120000, startDate: '2024-03-01', endDate: '2025-02-28', status: 'active', createdAt: new Date().toISOString() },
];

const mockProjects = [
  { projectName: '西塘智造港2期扩建', stage: 'construction', investment: 45000000, startDate: '2023-10-01', endDate: '2025-06-30', progress: 65, createdAt: new Date().toISOString() },
  { projectName: '安置房嘉园A区', stage: 'inspection', investment: 120000000, startDate: '2022-05-15', endDate: '2024-08-15', progress: 92, createdAt: new Date().toISOString() },
  { projectName: '古镇亮化工程', stage: 'completed', investment: 5000000, startDate: '2023-01-10', endDate: '2023-12-20', progress: 100, createdAt: new Date().toISOString() },
];

const mockDebts = [
  { type: 'loan', amount: 50000000, interestRate: 3.8, repaymentDate: '2025-12-15', createdAt: new Date().toISOString() },
  { type: 'bond', amount: 200000000, interestRate: 4.25, repaymentDate: '2028-06-20', createdAt: new Date().toISOString() },
  { type: 'trust', amount: 15000000, interestRate: 5.5, repaymentDate: '2024-11-30', createdAt: new Date().toISOString() },
];

const mockTrades = [
  { category: 'aluminum', type: 'purchase', productName: '铝锭 A00', quantity: 500, unitPrice: 18500, totalAmount: 9250000, date: '2024-05-01', createdAt: new Date().toISOString() },
  { category: 'steel', type: 'sale', productName: '螺纹钢 HRB400', quantity: 1200, unitPrice: 4120, totalAmount: 4944000, date: '2024-05-05', createdAt: new Date().toISOString() },
];

const mockMeetings = [
  { title: '资产管理部月度例会', type: 'monthly', date: '2024-05-02T14:00:00', location: '3号会议室', participants: ['张明', '王芳'], agenda: '本月租赁合同续签及租金收缴汇报', createdAt: new Date().toISOString() },
  { title: '西塘智造港2期整改专题会', type: 'topic', date: '2024-05-08T09:30:00', location: '1号会议室', participants: ['项目部全员', '施工方负责人'], agenda: '讨论施工质量整改方案及进度追赶', createdAt: new Date().toISOString() },
];

export const seedDatabase = async () => {
  const collections = [
    { name: 'assets', data: mockAssets },
    { name: 'projects', data: mockProjects },
    { name: 'debts', data: mockDebts },
    { name: 'trades', data: mockTrades },
    { name: 'meetings', data: mockMeetings },
    { name: 'leases', data: mockLeases },
  ];

  for (const col of collections) {
    const snap = await getDocs(collection(db, col.name));
    if (snap.empty) {
      console.log(`Seeding ${col.name}...`);
      for (const item of col.data) {
        await addDoc(collection(db, col.name), item);
      }
    }
  }
};
