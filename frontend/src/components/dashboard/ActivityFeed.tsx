'use client';
import { useEffect, useState } from 'react';
import { socket } from '@/lib/socket';
import { Clock, CheckCircle, XCircle, RotateCw } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';

interface MessageUpdate {
    id: string;
    status: string;
    lastUpdated: number;
    content: string;
    attemptCount: number;
}

export function ActivityFeed() {
    const [events, setEvents] = useState<MessageUpdate[]>([]);

    useEffect(() => {
        function onMessageUpdate(msg: MessageUpdate) {
            setEvents((prev) => [msg, ...prev].slice(0, 10)); // Keep last 10
        }

        socket.on('messageUpdate', onMessageUpdate);
        return () => {
            socket.off('messageUpdate', onMessageUpdate);
        };
    }, []);

    const getIcon = (status: string) => {
        switch (status) {
            case 'SUCCESS': return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'FAILED_MAX_RETRIES': return <XCircle className="w-4 h-4 text-red-500" />;
            case 'PROCESSING': return <RotateCw className="w-4 h-4 text-blue-500 animate-spin" />;
            default: return <Clock className="w-4 h-4 text-slate-400" />;
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 h-full">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-slate-800">Live Activity</h2>
                <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse" />
                    Live
                </span>
            </div>
            <div className="p-0">
                {events.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-sm">Waiting for events...</div>
                ) : (
                    <ul className="divide-y divide-slate-50">
                        {events.map((event, idx) => (
                            <li key={`${event.id}-${event.lastUpdated}-${idx}`} className="p-4 hover:bg-slate-50 transition-colors animate-in fade-in slide-in-from-top-1 duration-300">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-start">
                                        <div className="mt-1 mr-3">{getIcon(event.status)}</div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-800 line-clamp-1">{event.content}</p>
                                            <div className="flex items-center mt-1 space-x-2">
                                                <span className={clsx(
                                                    "text-xs px-1.5 py-0.5 rounded font-medium",
                                                    event.status === 'SUCCESS' ? "bg-green-100 text-green-700" :
                                                        event.status === 'FAILED_MAX_RETRIES' ? "bg-red-100 text-red-700" :
                                                            "bg-blue-100 text-blue-700"
                                                )}>
                                                    {event.status}
                                                </span>
                                                {event.attemptCount > 0 && (
                                                    <span className="text-xs text-slate-500">Try #{event.attemptCount}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-xs text-slate-400 whitespace-nowrap">
                                        {format(new Date(event.lastUpdated), 'HH:mm:ss')}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
