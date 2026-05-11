import { collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

const mockAssets = [
  { name: '西塘智造港A区1号厂房', type: 'factory', location: '嘉善县西塘镇大舜路158号', floor: '1-3', roomNumber: '全栋', status: 'leased', area: 15000, description: '电子信息产业标准化厂房', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { name: '西塘古镇纽扣博物馆办公楼', type: 'building', location: '西塘古镇核心区', floor: '1-2', roomNumber: '东侧办公区', status: 'vacant', area: 520, description: '文保建筑内设办公点', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { name: '嘉善国资大厦10楼', type: 'building', location: '嘉善县罗星街道新弘路', floor: '10', roomNumber: '1001', status: 'leased', area: 1200, description: '行政办公区', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { name: '西塘祥和里景区商铺', type: 'shop', location: '西塘祥和里商业街区', floor: '1', roomNumber: 'S-08', status: 'leased', area: 150, description: '特色旅游餐饮商铺', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { name: '嘉善人才公寓B栋', type: 'residential', location: '嘉善经济开发区', floor: '5', roomNumber: '502', status: 'vacant', area: 85, description: '高端人才配套住宅', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const mockLeases = [
  { assetId: 'sample_asset_1', tenantName: '嘉善纽扣电子配件有限责任公司', amount: 520000, startDate: '2024-01-01', endDate: '2026-12-31', status: 'active', createdAt: new Date().toISOString() },
  { assetId: 'sample_asset_4', tenantName: '西塘汉服文化体验中心', amount: 180000, startDate: '2024-03-15', endDate: '2027-03-14', status: 'active', createdAt: new Date().toISOString() },
];

const mockUtilities = [
  { assetName: '西塘智造港A区1号厂房', type: 'electricity', reading: 12540, amount: 8527.5, billingPeriod: '2024-04', status: 'unpaid' },
  { assetName: '西塘祥和里景区商铺', type: 'water', reading: 210, amount: 630, billingPeriod: '2024-04', status: 'paid' },
];

const mockValuations = [
  { assetName: '西塘客栈综合体', method: '收入法', value: 45000000, reportDate: '2024-02-10', agency: '嘉兴诚正评估', status: 'completed' },
  { assetName: '大舜纽扣园旧厂房', method: '市场法', value: 12000000, reportDate: '2023-11-20', agency: '浙江物华评估', status: 'expired' },
];

const mockContracts = [
  { title: '西塘智造港入驻协议', tenant: '纽扣电子', expiryDate: '2024-11-30', type: '租赁', status: '3个月内到期' },
  { title: '古镇旺街商铺租赁合同', tenant: '汉服中心', expiryDate: '2027-03-14', type: '租赁', status: '履行中' },
  { title: '人才公寓租赁协议', tenant: '张三', expiryDate: '2024-05-30', type: '住宅', status: '1个月内到期' },
];

const mockApprovals = [
  { type: '新签', title: '西塘智造港B区入驻审批', applicant: '中核机械', status: '审批中', progress: 40 },
  { type: '续签', title: '祥和里商铺续租审批', applicant: '特色餐饮', status: '已通过', progress: 100 },
];

const mockFinance = [
  { item: '2024-Q1租金结算', partner: '纽扣电子', amount: 130000, type: '开票', status: '已确认' },
  { item: '西塘祥和里水电代收', partner: '租户集合', amount: 4500, type: '收款', status: '待确认' },
];

const mockProjects = [
  { projectName: '西塘长三角一体化示范区2期', stage: 'construction', investment: 250000000, startDate: '2023-08-01', endDate: '2025-12-31', progress: 42, createdAt: new Date().toISOString() },
  { projectName: '西塘实业纽扣产业园改造', stage: 'design', investment: 85000000, startDate: '2024-04-15', endDate: '2026-06-30', progress: 15, createdAt: new Date().toISOString() },
  { projectName: '嘉善归谷智造小镇配套设施', stage: 'completed', investment: 120000000, startDate: '2022-01-10', endDate: '2023-11-20', progress: 100, createdAt: new Date().toISOString() },
];

const mockProjectDocs = [
  { projectName: '西塘长三角一体化示范区2期', docName: '立项批复文件', category: '立项资料', version: 'v1.0', uploadDate: '2023-07-20' },
  { projectName: '西塘实业纽扣产业园改造', docName: '初步设计图纸', category: '设计资料', version: 'v2.1', uploadDate: '2024-04-01' },
];

const mockProjectChanges = [
  { projectName: '西塘长三角一体化示范区2期', changeType: '设计变更', reason: '地质条件变化', costImpact: 1200000, status: '已审批' },
  { projectName: '西塘实业纽扣产业园改造', changeType: '工程变更', reason: '材料替换', costImpact: -50000, status: '审核中' },
];

const mockProjectParticipants = [
  { unitName: '浙江中核建设有限公司', type: '施工单位', contact: '张工', phone: '13812345678', score: 92 },
  { unitName: '嘉兴求真监理有限公司', type: '监理单位', contact: '李工', phone: '13988776655', score: 95 },
];

const mockProjectReports = [
  { unitName: '浙江中核建设有限公司', reportType: '周报', title: '5月第一周进度汇报', reportDate: '2024-05-05', status: '已审核' },
];

const mockProjectRectifications = [
  { title: '基坑支护加固整改', project: '一体化示范区2期', urgency: '紧急', status: '整改中', deadline: '2024-05-20' },
  { title: '安全帽佩戴违规整改', project: '纽扣产业园改造', urgency: '一般', status: '已完成', deadline: '2024-05-12' },
];

const mockProjectResettlement = [
  { roomNumber: '嘉园A区-1-101', area: 89.5, layout: '两室一厅', status: '已交付', tenant: '王大爷' },
  { roomNumber: '嘉园A区-1-102', area: 120.2, layout: '三室两厅', status: '待选房', tenant: '' },
];

const mockDebts = [
  { type: 'loan', amount: 80000000, interestRate: 3.65, repaymentDate: '2025-05-20', createdAt: new Date().toISOString() },
  { type: 'bond', amount: 300000000, interestRate: 4.1, repaymentDate: '2029-03-15', createdAt: new Date().toISOString() },
];

const mockTrades = [
  { category: 'aluminum', type: 'purchase', productName: '嘉善1号铝锭', quantity: 800, unitPrice: 18750, totalAmount: 15000000, date: '2024-05-10', createdAt: new Date().toISOString() },
  { category: 'steel', type: 'sale', productName: '嘉兴特种螺纹钢', quantity: 2000, unitPrice: 4050, totalAmount: 8100000, date: '2024-05-11', createdAt: new Date().toISOString() },
];

const mockMeetings = [
  { title: '西塘实业Q2季度资产核对专题会', type: 'monthly', date: '2024-05-15T14:00:00', location: '实业大厦A302', participants: ['张三', '李四', '王五'], agenda: '确认古镇核心区资产评估结果', createdAt: new Date().toISOString() },
  { title: '一体化示范区项目进度周例会', type: 'weekly', date: '2024-05-13T09:00:00', location: '项目部会议室', participants: ['工程组全员'], agenda: '讨论施工材料供应短缺解决方案', createdAt: new Date().toISOString() },
];

export const seedDatabase = async () => {
  const collections = [
    { name: 'assets', data: mockAssets },
    { name: 'projects', data: mockProjects },
    { name: 'project_docs', data: mockProjectDocs },
    { name: 'project_changes', data: mockProjectChanges },
    { name: 'project_participants', data: mockProjectParticipants },
    { name: 'project_reports', data: mockProjectReports },
    { name: 'project_rectifications', data: mockProjectRectifications },
    { name: 'project_resettlement', data: mockProjectResettlement },
    { name: 'debts', data: mockDebts },
    { name: 'trades', data: mockTrades },
    { name: 'meetings', data: mockMeetings },
    { name: 'leases', data: mockLeases },
    { name: 'utilities', data: mockUtilities },
    { name: 'valuations', data: mockValuations },
    { name: 'contracts', data: mockContracts },
    { name: 'approvals', data: mockApprovals },
    { name: 'finance', data: mockFinance },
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
