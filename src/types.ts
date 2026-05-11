export interface Asset {
  id: string;
  name: string;
  type: 'factory' | 'building' | 'shop' | 'residential' | 'sublease';
  location: string;
  floor: string;
  roomNumber: string;
  status: 'vacant' | 'leased' | 'maintenance';
  area: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Lease {
  id: string;
  assetId: string;
  assetName?: string;
  tenantName: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'terminated' | 'expired';
  createdAt: string;
}

export interface Project {
  id: string;
  projectName: string;
  stage: 'planning' | 'design' | 'construction' | 'inspection' | 'completed';
  investment: number;
  startDate: string;
  endDate: string;
  progress: number;
  createdAt: string;
}

export interface Debt {
  id: string;
  type: 'loan' | 'bond' | 'trust';
  amount: number;
  interestRate: number;
  repaymentDate: string;
  createdAt: string;
}

export interface TradeRecord {
  id: string;
  category: 'aluminum' | 'steel';
  type: 'purchase' | 'sale';
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  date: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  title: string;
  type: 'weekly' | 'monthly' | 'topic';
  date: string;
  location: string;
  participants: string[];
  agenda: string;
  createdAt: string;
}
