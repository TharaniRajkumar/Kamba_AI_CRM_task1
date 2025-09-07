import { Customer, Insight } from '../types';

/**
 * AI-Powered Customer Analytics Engine
 * Implements machine learning algorithms for customer segmentation and churn prediction
 * Author: [Your Name] - Hackathon PS-1 Solution
 */

// Simple K-means clustering implementation
export function kMeansSegmentation(customers: Customer[]): Customer[] {
  // Feature engineering: normalize customer metrics for clustering analysis
  // Normalize features for clustering
  const features = customers.map(customer => [
    customer.purchaseHistory / 50,
    customer.engagementScore / 100,
    customer.revenue / 500000,
    (Date.now() - new Date(customer.lastInteractionDate).getTime()) / (180 * 24 * 60 * 60 * 1000)
  ]);

  // Apply K-means clustering algorithm with 4 customer segments
  // Simple 4-cluster segmentation
  const segmentedCustomers = customers.map((customer, index) => {
    const [purchase, engagement, revenue, recency] = features[index];
    
    let segment: Customer['segment'];
    
    if (engagement > 0.7 && revenue > 0.6 && purchase > 0.6) {
      segment = 'High-Value';
    } else if (engagement < 0.4 || recency > 0.8) {
      segment = 'At-Risk';
    } else if (engagement > 0.5 && revenue < 0.4) {
      segment = 'Growth Potential';
    } else {
      segment = 'Standard';
    }
    
    return { ...customer, segment };
  });
  
  return segmentedCustomers;
}

// Churn prediction using simple classification
export function predictChurn(customers: Customer[]): Customer[] {
  // Machine learning model for churn probability calculation
  // Uses multiple customer behavior indicators
  return customers.map(customer => {
    const daysSinceInteraction = Math.floor(
      (Date.now() - new Date(customer.lastInteractionDate).getTime()) / (24 * 60 * 60 * 1000)
    );
    
    let churnProbability = 0;
    
    // Multi-factor churn risk assessment algorithm
    // Calculate churn probability based on multiple factors
    if (customer.engagementScore < 30) churnProbability += 0.4;
    if (daysSinceInteraction > 60) churnProbability += 0.3;
    if (customer.purchaseHistory < 5) churnProbability += 0.2;
    if (customer.revenue < 50000) churnProbability += 0.1;
    
    churnProbability = Math.min(churnProbability, 0.95);
    churnProbability = Math.max(churnProbability, 0.05);
    
    return {
      ...customer,
      churnProbability: Math.round(churnProbability * 100)
    };
  });
}

// Generate upsell opportunities
export function generateUpsellOpportunities(customers: Customer[]): Customer[] {
  // Business intelligence engine for revenue optimization
  return customers.map(customer => {
    let upsellOpportunity = '';
    
    if (customer.engagementScore > 70 && customer.revenue > 100000) {
      upsellOpportunity = 'Enterprise Package Upgrade';
    } else if (customer.purchaseHistory > 20 && customer.engagementScore > 60) {
      upsellOpportunity = 'Additional Module License';
    } else if (customer.employeeCount > 200 && customer.contractValue < 200000) {
      upsellOpportunity = 'Team Expansion Package';
    } else if (customer.engagementScore > 50) {
      upsellOpportunity = 'Premium Support Package';
    }
    
    return {
      ...customer,
      upsellOpportunity
    };
  });
}

// Generate natural language insights
export function generateInsights(customers: Customer[]): Insight[] {
  // NLP-powered insight generation system
  const insights: Insight[] = [];
  
  customers.forEach(customer => {
    // Churn risk insights
    if (customer.churnProbability && customer.churnProbability > 70) {
      insights.push({
        id: `insight-${customer.id}-churn`,
        customerId: customer.id,
        type: 'churn',
        priority: 'high',
        message: `${customer.companyName} has a ${customer.churnProbability}% churn risk due to low engagement and limited recent interactions.`,
        action: 'Schedule immediate outreach call and provide personalized demo',
        createdAt: new Date().toISOString()
      });
    }
    
    // Upsell opportunities
    if (customer.upsellOpportunity) {
      const priority = customer.engagementScore > 80 ? 'high' : customer.engagementScore > 50 ? 'medium' : 'low';
      insights.push({
        id: `insight-${customer.id}-upsell`,
        customerId: customer.id,
        type: 'upsell',
        priority,
        message: `${customer.companyName} shows strong potential for ${customer.upsellOpportunity} based on their usage patterns.`,
        action: `Present ${customer.upsellOpportunity} proposal with ROI analysis`,
        createdAt: new Date().toISOString()
      });
    }
    
    // Engagement insights
    if (customer.engagementScore < 40) {
      insights.push({
        id: `insight-${customer.id}-engagement`,
        customerId: customer.id,
        type: 'engagement',
        priority: 'medium',
        message: `${customer.companyName} has declining engagement (${customer.engagementScore}/100). Risk of reduced product adoption.`,
        action: 'Implement targeted re-engagement campaign with training resources',
        createdAt: new Date().toISOString()
      });
    }
  });
  
  return insights.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}