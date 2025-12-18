import { format, differenceInMilliseconds } from 'date-fns';
import { CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

interface HistoryEvent {
    timestamp: number;
    status: string;
    note?: string;
}

interface RetryTimelineProps {
    history: HistoryEvent[];
    nextRetry?: number | null;
}

export function RetryTimeline({ history, nextRetry }: RetryTimelineProps) {
    // Sort by timestamp
    const sorted = [...history].sort((a, b) => a.timestamp - b.timestamp);

    const getIcon = (status: string) => {
        switch (status) {
            case 'SUCCESS': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'FAILED': return <XCircle className="w-5 h-5 text-red-500" />;
            case 'GIVE_UP': return <AlertTriangle className="w-5 h-5 text-red-600" />;
            case 'SCHEDULED': return <Clock className="w-5 h-5 text-blue-500" />;
            default: return <div className="w-2 h-2 bg-slate-300 rounded-full" />;
        }
    };

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-900">Retry Timeline</h3>
            <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pb-4">
                {sorted.map((event, idx) => {
                    const prev = sorted[idx - 1];
                    const diff = prev ? differenceInMilliseconds(event.timestamp, prev.timestamp) : 0;

                    return (
                        <div key={idx} className="relative pl-8">
                            <div className="absolute -left-[9px] top-1 bg-white p-1">
                                {getIcon(event.status)}
                            </div>
                            <div className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                                <div className="flex justify-between">
                                    <span className="font-medium text-slate-800">{event.status}</span>
                                    <span className="text-xs text-slate-500">{format(event.timestamp, 'HH:mm:ss.SSS')}</span>
                                </div>
                                {event.note && <p className="text-sm text-slate-600 mt-1">{event.note}</p>}
                                {diff > 0 && <p className="text-xs text-slate-400 mt-2">+{diff}ms since last event</p>}
                            </div>
                        </div>
                    );
                })}

                {nextRetry && (
                    <div className="relative pl-8">
                        <div className="absolute -left-[9px] top-1 bg-white p-1">
                            <Clock className="w-5 h-5 text-indigo-500 animate-pulse" />
                        </div>
                        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                            <span className="font-medium text-indigo-800">Next Retry Scheduled</span>
                            <p className="text-sm text-indigo-600 mt-1">Due at {format(nextRetry, 'HH:mm:ss')}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
