import { Customer } from '../types';

/**
 * Mock CRM Data Generator
 * Simulates realistic B2B customer data for demonstration
 * Mimics Freshworks CRM export format as specified in requirements
 */

const industries = [
  'Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail',
  'Education', 'Real Estate', 'Consulting', 'Media', 'Energy'
];

const companyNames = [
  'TechCorp Solutions', 'HealthFirst Medical', 'FinanceWise Inc', 'ManufacturePro',
  'RetailMax Group', 'EduTech Systems', 'PropertyPlus', 'ConsultExpert',
  'MediaFlow Co', 'EnergyCore Ltd', 'DataDriven Analytics', 'CloudScale Systems',
  'InnovateNow Solutions', 'SecureNet Technologies', 'GrowthMatrix Inc',
  'SmartBusiness Tools', 'NextGen Enterprises', 'ProActive Services',
  'OptimalPerformance Co', 'FutureReady Systems'
];

export function generateMockCrmData(): Customer[] {
  // Generate 100 realistic B2B customer records
  const customers: Customer[] = [];
  
  for (let i = 0; i < 100; i++) {
    // Simulate realistic business metrics and interaction patterns
    const lastInteractionDays = Math.floor(Math.random() * 180);
    const lastInteractionDate = new Date();
    lastInteractionDate.setDate(lastInteractionDate.getDate() - lastInteractionDays);
    
    const revenue = Math.floor(Math.random() * 500000) + 10000;
    const contractValue = Math.floor(revenue * (0.8 + Math.random() * 0.4));
    const employeeCount = Math.floor(Math.random() * 1000) + 10;
    
    customers.push({
      id: `CUST-${(i + 1).toString().padStart(3, '0')}`,
      companyName: companyNames[Math.floor(Math.random() * companyNames.length)],
      industry: industries[Math.floor(Math.random() * industries.length)],
      purchaseHistory: Math.floor(Math.random() * 50) + 1,
      engagementScore: Math.floor(Math.random() * 100) + 1,
      lastInteractionDate: lastInteractionDate.toISOString().split('T')[0],
      revenue,
      contractValue,
      employeeCount
    });
  }
  
  return customers;
}

// Pre-generated dataset for consistent demo experience
export const mockCrmData = generateMockCrmData();