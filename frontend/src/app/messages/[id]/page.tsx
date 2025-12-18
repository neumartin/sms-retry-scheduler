'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { RetryTimeline } from '@/components/messages/RetryTimeline';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function MessageDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [message, setMessage] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMessage();
        const interval = setInterval(fetchMessage, 2000); // Poll faster for detail
        return () => clearInterval(interval);
    }, [id]);

    const fetchMessage = async () => {
        try {
            // id can be array, grab first if so
            const msgId = Array.isArray(id) ? id[0] : id;
            if (!msgId) return;
            const data = await api.get(`/messages/${msgId}`);
            setMessage(data);
        } catch (e) {
            console.error(e);
            // router.push('/messages');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !message) return <div className="p-8 text-center">Loading details...</div>;
    if (!message) return <div className="p-8 text-center text-red-500">Message not found</div>;

    return (
        <div className="space-y-6">
            <Link href="/messages" className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Messages
            </Link>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                <header className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-2">Message Details</h1>
                        <div className="font-mono text-sm text-slate-500 bg-slate-50 p-2 rounded inline-block select-all">
                            ID: {message.id}
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-slate-500 uppercase tracking-wide font-medium">Status:</span>
                        <span className="px-3 py-1 bg-slate-900 text-white rounded text-sm font-bold">
                            {message.status}
                        </span>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 space-y-6">
                        <div>
                            <h3 className="text-sm font-medium text-slate-500 uppercase mb-2">Content</h3>
                            <div className="bg-slate-50 p-4 rounded-lg text-slate-800 border border-slate-200">
                                {message.content}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-slate-500 uppercase mb-2">Metadata</h3>
                            <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                                <span className="text-slate-500">Attempts</span>
                                <span className="font-medium">{message.attemptCount} / 6</span>
                            </div>
                            <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                                <span className="text-slate-500">Created</span>
                                <span className="font-medium">{new Date(message.createdAt).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                                <span className="text-slate-500">Last Update</span>
                                <span className="font-medium">{new Date(message.lastUpdated).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-2 border-l border-slate-100 pl-8">
                        <RetryTimeline
                            history={message.history || []}
                            nextRetry={message.nextScheduledRetryAt}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
