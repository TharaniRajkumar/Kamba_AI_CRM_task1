import { Customer, Insight } from '../types';

export class CRMChatbot {
  private customers: Customer[];
  private insights: Insight[];

  constructor(customers: Customer[], insights: Insight[]) {
    this.customers = customers;
    this.insights = insights;
  }

  processQuery(query: string): string {
    const normalizedQuery = query.toLowerCase();
    
    // Churn-related queries
    if (normalizedQuery.includes('churn') || normalizedQuery.includes('at risk')) {
      const atRiskCustomers = this.customers.filter(c => c.churnProbability && c.churnProbability > 50);
      if (normalizedQuery.includes('how many') || normalizedQuery.includes('count')) {
        return `There are ${atRiskCustomers.length} customers at risk of churn (>50% probability).`;
      }
      const topRisk = atRiskCustomers.sort((a, b) => (b.churnProbability || 0) - (a.churnProbability || 0)).slice(0, 3);
      return `Top customers at risk of churn:\n${topRisk.map(c => `• ${c.companyName} (${c.churnProbability}% risk)`).join('\n')}`;
    }
    
    // High-value customer queries
    if (normalizedQuery.includes('high value') || normalizedQuery.includes('high-value')) {
      const highValueCustomers = this.customers.filter(c => c.segment === 'High-Value');
      return `You have ${highValueCustomers.length} high-value customers including:\n${highValueCustomers.slice(0, 3).map(c => `• ${c.companyName} ($${c.revenue.toLocaleString()} revenue)`).join('\n')}`;
    }
    
    // Upsell opportunity queries
    if (normalizedQuery.includes('upsell') || normalizedQuery.includes('opportunity')) {
      const upsellCustomers = this.customers.filter(c => c.upsellOpportunity);
      const topUpsells = upsellCustomers.slice(0, 3);
      return `Top upsell opportunities:\n${topUpsells.map(c => `• ${c.companyName}: ${c.upsellOpportunity}`).join('\n')}`;
    }
    
    // Revenue queries
    if (normalizedQuery.includes('revenue') || normalizedQuery.includes('total')) {
      const totalRevenue = this.customers.reduce((sum, c) => sum + c.revenue, 0);
      const avgRevenue = totalRevenue / this.customers.length;
      return `Total customer revenue: $${totalRevenue.toLocaleString()}\nAverage revenue per customer: $${Math.round(avgRevenue).toLocaleString()}`;
    }
    
    // Segment queries
    if (normalizedQuery.includes('segment')) {
      const segments = ['High-Value', 'At-Risk', 'Growth Potential', 'Standard'];
      const segmentCounts = segments.map(s => ({
        segment: s,
        count: this.customers.filter(c => c.segment === s).length
      }));
      return `Customer segments:\n${segmentCounts.map(s => `• ${s.segment}: ${s.count} customers`).join('\n')}`;
    }
    
    // Industry queries
    if (normalizedQuery.includes('industry')) {
      const industries = [...new Set(this.customers.map(c => c.industry))];
      const industryRevenue = industries.map(industry => ({
        industry,
        revenue: this.customers.filter(c => c.industry === industry).reduce((sum, c) => sum + c.revenue, 0)
      })).sort((a, b) => b.revenue - a.revenue);
      
      return `Top industries by revenue:\n${industryRevenue.slice(0, 3).map(i => `• ${i.industry}: $${i.revenue.toLocaleString()}`).join('\n')}`;
    }
    
    // Engagement queries
    if (normalizedQuery.includes('engagement')) {
      const avgEngagement = this.customers.reduce((sum, c) => sum + c.engagementScore, 0) / this.customers.length;
      const lowEngagement = this.customers.filter(c => c.engagementScore < 40).length;
      return `Average engagement score: ${Math.round(avgEngagement)}/100\n${lowEngagement} customers have low engagement (<40)`;
    }
    
    // Default response with suggestions
    return `I can help you with information about:\n• Customer churn risks\n• High-value customers\n• Upsell opportunities\n• Revenue analysis\n• Customer segments\n• Industry breakdowns\n• Engagement metrics\n\nTry asking: "Which customers are at risk of churn?" or "Show me upsell opportunities"`;
  }
}