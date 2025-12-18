'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MessageSquare, Settings, Activity } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
    { href: '/config', label: 'Configuration', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed inset-y-0 left-0 z-10 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 transform translate-x-0">
            <div className="flex items-center justify-center h-16 border-b border-slate-800">
                <Activity className="w-6 h-6 mr-2 text-indigo-500" />
                <span className="text-xl font-bold tracking-wider">SMS Retry</span>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                'flex items-center px-4 py-3 rounded-lg transition-colors duration-200',
                                isActive
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            )}
                        >
                            <Icon className="w-5 h-5 mr-3" />
                            <span className="font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
            <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
                v1.0.0
            </div>
        </aside>
    );
}
