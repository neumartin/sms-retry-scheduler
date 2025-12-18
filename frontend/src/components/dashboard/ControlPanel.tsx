'use client';
import { useState, useEffect } from 'react';
import { Play, Pause, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import clsx from 'clsx';

export function ControlPanel() {
    const [running, setRunning] = useState<boolean>(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkStatus();
        // Poll status every 5s just in case
        const interval = setInterval(checkStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const checkStatus = async () => {
        try {
            const data = await api.get('/control/status');
            setRunning(data.running);
        } catch (e) {
            console.error(e);
        }
    };

    const toggle = async () => {
        setLoading(true);
        try {
            const endpoint = running ? '/control/stop' : '/control/start';
            await api.post(endpoint, {});
            setRunning(!running);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
            <h2 className="text-lg font-semibold mb-4 text-slate-800">System Control</h2>
            <div className="flex items-center space-x-4">
                <div className="flex-1">
                    <div className="flex items-center">
                        <div className={clsx('w-3 h-3 rounded-full mr-2', running ? 'bg-green-500 animate-pulse' : 'bg-red-500')} />
                        <span className="font-medium text-slate-700">{running ? 'System Running' : 'System Stopped'}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                        {running ? 'Processing retry queue active.' : 'Processing paused. No messages will be sent.'}
                    </p>
                </div>
                <button
                    onClick={toggle}
                    disabled={loading}
                    className={clsx(
                        'flex items-center px-4 py-2 rounded-lg font-medium transition-colors',
                        running
                            ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                            : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                    )}
                >
                    {loading ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : running ? (
                        <><Pause className="w-5 h-5 mr-2" /> Stop</>
                    ) : (
                        <><Play className="w-5 h-5 mr-2" /> Start</>
                    )}
                </button>
            </div>
        </div>
    );
}
