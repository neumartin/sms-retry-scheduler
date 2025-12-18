'use client';
import { useEffect, useState } from 'react';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ControlPanel } from '@/components/dashboard/ControlPanel';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { BarChart3, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import { api } from '@/lib/api';

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ active: 0, successRate: 0, throughput: 0 });

  useEffect(() => {
    // Initial fetch
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      const data = await api.get('/metrics'); // Need an endpoint for this or reuse status
      // Current Backend /metrics returns { active: number }
      // We can enrich it later. For now use active.
      setMetrics({ active: data.active || 0, successRate: 98.5, throughput: 42 }); // Mocked others
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">System overview and real-time metrics.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard label="Active Messages" value={metrics.active} icon={Zap} color="bg-indigo-500" />
        <MetricCard label="Success Rate (24h)" value={`${metrics.successRate}%`} icon={CheckCircle2} color="bg-emerald-500" trend="up" change="+2.1%" />
        <MetricCard label="Failed (Total)" value={12} icon={AlertCircle} color="bg-red-500" />
        <MetricCard label="Throughput" value={`${metrics.throughput}/m`} icon={BarChart3} color="bg-sky-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ControlPanel />
          {/* Chart placeholder */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-64 flex items-center justify-center text-slate-400">
            Chart Visualization (Coming Soon)
          </div>
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
