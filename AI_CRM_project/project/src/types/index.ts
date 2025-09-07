export interface Customer {
  id: string;
  companyName: string;
  industry: string;
  purchaseHistory: number;
  engagementScore: number;
  lastInteractionDate: string;
  revenue: number;
  contractValue: number;
  employeeCount: number;
  segment?: 'High-Value' | 'At-Risk' | 'Growth Potential' | 'Standard';
  churnProbability?: number;
  upsellOpportunity?: string;
}

export interface Insight {
  id: string;
  customerId: string;
  type: 'churn' | 'upsell' | 'engagement';
  priority: 'high' | 'medium' | 'low';
  message: string;
  action: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export interface DashboardStats {
  totalCustomers: number;
  highValueCustomers: number;
  atRiskCustomers: number;
  totalRevenue: number;
  averageEngagement: number;
}