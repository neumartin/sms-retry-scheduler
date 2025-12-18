import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface MetricCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    change?: string;
    trend?: 'up' | 'down' | 'neutral';
    color?: string; // e.g. 'bg-blue-500'
}

export function MetricCard({ label, value, icon: Icon, change, trend, color = 'bg-blue-500' }: MetricCardProps) {
    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100 flex items-center">
            <div className={clsx('p-3 rounded-lg mr-4', color, 'text-white')}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <div className="flex items-baseline">
                    <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
                    {change && (
                        <span className={clsx('ml-2 text-xs font-medium', trend === 'up' ? 'text-green-600' : 'text-red-600')}>
                            {change}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
