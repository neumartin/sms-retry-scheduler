'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { MessageSquare, Search, Filter, Loader2, Send } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';

export default function MessagesPage() {
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('ALL');
    const [content, setContent] = useState('');
    const [count, setCount] = useState(1);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Polling
        return () => clearInterval(interval);
    }, [filter]);

    const fetchMessages = async () => {
        try {
            const query = filter !== 'ALL' ? `?status=${filter}` : '';
            const data = await api.get(`/messages${query}`);
            // Sort by lastUpdated desc
            data.sort((a: any, b: any) => b.lastUpdated - a.lastUpdated);
            setMessages(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content) return;
        setSending(true);
        try {
            if (count > 1) {
                await api.post('/messages/bulk', { content, count });
            } else {
                await api.post('/messages', { content });
            }
            setContent('');
            setCount(1);
            fetchMessages();
        } catch (err) {
            console.error(err);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
                    <p className="text-slate-500">Manage and track SMS delivery.</p>
                </div>
            </header>

            {/* Send Form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                    <Send className="w-5 h-5 mr-2" /> Send New Message
                </h2>
                <form onSubmit={handleSend} className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Content</label>
                        <input
                            type="text"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter message content..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Copies</label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={count}
                            onChange={(e) => setCount(parseInt(e.target.value))}
                            className="w-24 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={sending || !content}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send'}
                    </button>
                </form>
            </div>

            {/* Filters & List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-4">
                    <div className="flex bg-slate-100 rounded-lg p-1">
                        {['ALL', 'PENDING', 'PROCESSING', 'SUCCESS', 'FAILED_MAX_RETRIES'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={clsx(
                                    'px-3 py-1.5 text-xs font-medium rounded-md transition-all',
                                    filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                )}
                            >
                                {f === 'FAILED_MAX_RETRIES' ? 'FAILED' : f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-700 font-medium">
                            <tr>
                                <th className="px-6 py-3">ID</th>
                                <th className="px-6 py-3">Content</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Attempts</th>
                                <th className="px-6 py-3">Updated</th>
                                <th className="px-6 py-3">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
                            ) : messages.length === 0 ? (
                                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">No messages found.</td></tr>
                            ) : (
                                messages.map((msg) => (
                                    <tr key={msg.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs">{msg.id.slice(0, 8)}...</td>
                                        <td className="px-6 py-4 max-w-xs truncate">{msg.content}</td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                'px-2 py-1 rounded text-xs font-medium',
                                                msg.status === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                                                    msg.status.includes('FAILED') ? 'bg-red-100 text-red-700' :
                                                        'bg-blue-100 text-blue-700'
                                            )}>
                                                {msg.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{msg.attemptCount}</td>
                                        <td className="px-6 py-4">{format(msg.lastUpdated, 'MMM d, HH:mm:ss')}</td>
                                        <td className="px-6 py-4">
                                            <Link href={`/messages/${msg.id}`} className="text-indigo-600 hover:underline">View</Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
