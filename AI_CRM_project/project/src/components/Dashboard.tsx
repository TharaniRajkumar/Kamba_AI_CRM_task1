import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Users, TrendingUp, AlertTriangle, DollarSign, MessageCircle, Search } from 'lucide-react';
import { Customer, Insight, ChatMessage, DashboardStats } from '../types';
import { mockCrmData } from '../data/mockCrmData';
import { kMeansSegmentation, predictChurn, generateUpsellOpportunities, generateInsights } from '../utils/aiAlgorithms';
import { CRMChatbot } from '../utils/chatbot';
import { clsx } from 'clsx';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export default function Dashboard() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    highValueCustomers: 0,
    atRiskCustomers: 0,
    totalRevenue: 0,
    averageEngagement: 0
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      message: 'Hello! I\'m your AI CRM assistant. Ask me about customer insights, churn risks, or upsell opportunities.',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatbot, setChatbot] = useState<CRMChatbot | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'insights' | 'chat'>('dashboard');

  useEffect(() => {
    // Process CRM data with AI algorithms
    let processedCustomers = mockCrmData;
    processedCustomers = kMeansSegmentation(processedCustomers);
    processedCustomers = predictChurn(processedCustomers);
    processedCustomers = generateUpsellOpportunities(processedCustomers);
    
    const generatedInsights = generateInsights(processedCustomers);
    
    setCustomers(processedCustomers);
    setInsights(generatedInsights);
    setChatbot(new CRMChatbot(processedCustomers, generatedInsights));
    
    // Calculate stats
    const totalRevenue = processedCustomers.reduce((sum, c) => sum + c.revenue, 0);
    const avgEngagement = processedCustomers.reduce((sum, c) => sum + c.engagementScore, 0) / processedCustomers.length;
    
    setStats({
      totalCustomers: processedCustomers.length,
      highValueCustomers: processedCustomers.filter(c => c.segment === 'High-Value').length,
      atRiskCustomers: processedCustomers.filter(c => c.churnProbability && c.churnProbability > 50).length,
      totalRevenue,
      averageEngagement: Math.round(avgEngagement)
    });
  }, []);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !chatbot) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: chatInput,
      sender: 'user',
      timestamp: new Date()
    };

    const botResponse = chatbot.processQuery(chatInput);
    const botMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      message: botResponse,
      sender: 'bot',
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage, botMessage]);
    setChatInput('');
  };

  const segmentData = [
    { name: 'High-Value', value: customers.filter(c => c.segment === 'High-Value').length, color: '#3B82F6' },
    { name: 'Growth Potential', value: customers.filter(c => c.segment === 'Growth Potential').length, color: '#10B981' },
    { name: 'Standard', value: customers.filter(c => c.segment === 'Standard').length, color: '#F59E0B' },
    { name: 'At-Risk', value: customers.filter(c => c.segment === 'At-Risk').length, color: '#EF4444' }
  ];

  const revenueByIndustry = [...new Set(customers.map(c => c.industry))]
    .map(industry => ({
      industry,
      revenue: customers.filter(c => c.industry === industry).reduce((sum, c) => sum + c.revenue, 0)
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const churnData = customers
    .filter(c => c.churnProbability)
    .map(c => ({
      company: c.companyName.slice(0, 15),
      churnRisk: c.churnProbability,
      revenue: c.revenue
    }))
    .sort((a, b) => (b.churnRisk || 0) - (a.churnRisk || 0))
    .slice(0, 8);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">CRM Insights</h1>
                <p className="text-slate-600">AI-Powered Customer Intelligence</p>
              </div>
            </div>
            <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
              {[
                { key: 'dashboard', label: 'Dashboard', icon: TrendingUp },
                { key: 'customers', label: 'Customers', icon: Users },
                { key: 'insights', label: 'Insights', icon: AlertTriangle },
                { key: 'chat', label: 'AI Assistant', icon: MessageCircle }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={clsx(
                    'px-4 py-2 rounded-md font-medium text-sm transition-all duration-200 flex items-center space-x-2',
                    activeTab === key
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'blue' },
            { label: 'High-Value Customers', value: stats.highValueCustomers, icon: TrendingUp, color: 'green' },
            { label: 'At-Risk Customers', value: stats.atRiskCustomers, icon: AlertTriangle, color: 'red' },
            { label: 'Total Revenue', value: `$${(stats.totalRevenue / 1000000).toFixed(1)}M`, icon: DollarSign, color: 'purple' }
          ].map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                </div>
                <div className={clsx(
                  'w-12 h-12 rounded-lg flex items-center justify-center',
                  stat.color === 'blue' && 'bg-blue-100 text-blue-600',
                  stat.color === 'green' && 'bg-green-100 text-green-600',
                  stat.color === 'red' && 'bg-red-100 text-red-600',
                  stat.color === 'purple' && 'bg-purple-100 text-purple-600'
                )}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Customer Segments */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Customer Segments</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={segmentData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {segmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Revenue by Industry */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Revenue by Industry</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueByIndustry}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="industry" angle={-45} textAnchor="end" height={80} fontSize={12} />
                    <YAxis tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`} fontSize={12} />
                    <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Revenue']} />
                    <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Churn Risk Analysis */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Churn Risk Analysis</h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={churnData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="company" angle={-45} textAnchor="end" height={80} fontSize={12} />
                  <YAxis yAxisId="left" domain={[0, 100]} tickFormatter={(value) => `${value}%`} fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`} fontSize={12} />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'churnRisk' ? `${value}%` : `$${Number(value).toLocaleString()}`,
                      name === 'churnRisk' ? 'Churn Risk' : 'Revenue'
                    ]}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="churnRisk" fill="#EF4444" name="Churn Risk %" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="revenue" fill="#3B82F6" name="Revenue" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Customer Overview</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Company</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Industry</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Segment</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Revenue</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Churn Risk</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Engagement</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Upsell</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {customers.slice(0, 20).map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{customer.companyName}</div>
                        <div className="text-sm text-slate-500">{customer.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {customer.industry}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                          customer.segment === 'High-Value' && 'bg-blue-100 text-blue-800',
                          customer.segment === 'At-Risk' && 'bg-red-100 text-red-800',
                          customer.segment === 'Growth Potential' && 'bg-green-100 text-green-800',
                          customer.segment === 'Standard' && 'bg-yellow-100 text-yellow-800'
                        )}>
                          {customer.segment}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        ${customer.revenue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className={clsx(
                            'text-sm font-medium',
                            (customer.churnProbability || 0) > 70 && 'text-red-600',
                            (customer.churnProbability || 0) > 40 && (customer.churnProbability || 0) <= 70 && 'text-yellow-600',
                            (customer.churnProbability || 0) <= 40 && 'text-green-600'
                          )}>
                            {customer.churnProbability}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${customer.engagementScore}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-slate-500">{customer.engagementScore}/100</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {customer.upsellOpportunity || 'None'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">AI-Generated Insights</h3>
              <div className="space-y-4">
                {insights.slice(0, 15).map((insight) => (
                  <div 
                    key={insight.id}
                    className={clsx(
                      'p-4 rounded-lg border-l-4',
                      insight.priority === 'high' && 'bg-red-50 border-red-400',
                      insight.priority === 'medium' && 'bg-yellow-50 border-yellow-400',
                      insight.priority === 'low' && 'bg-blue-50 border-blue-400'
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={clsx(
                            'px-2 py-1 text-xs font-medium rounded-full uppercase',
                            insight.type === 'churn' && 'bg-red-100 text-red-800',
                            insight.type === 'upsell' && 'bg-green-100 text-green-800',
                            insight.type === 'engagement' && 'bg-blue-100 text-blue-800'
                          )}>
                            {insight.type}
                          </span>
                          <span className={clsx(
                            'px-2 py-1 text-xs font-medium rounded-full',
                            insight.priority === 'high' && 'bg-red-200 text-red-800',
                            insight.priority === 'medium' && 'bg-yellow-200 text-yellow-800',
                            insight.priority === 'low' && 'bg-blue-200 text-blue-800'
                          )}>
                            {insight.priority} priority
                          </span>
                        </div>
                        <p className="text-slate-700 font-medium mb-2">{insight.message}</p>
                        <p className="text-sm text-slate-600">
                          <strong>Recommended Action:</strong> {insight.action}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-96 flex flex-col">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">AI Assistant</h3>
              <p className="text-sm text-slate-600">Ask me about your customers, churn risks, or upsell opportunities</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((message) => (
                <div key={message.id} className={clsx(
                  'flex',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}>
                  <div className={clsx(
                    'max-w-xs lg:max-w-md px-4 py-2 rounded-lg whitespace-pre-wrap',
                    message.sender === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-100 text-slate-900'
                  )}>
                    {message.message}
                  </div>
                </div>
              ))}
            </div>
            
            <form onSubmit={handleChatSubmit} className="p-4 border-t border-slate-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about customers, churn, upsell opportunities..."
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}