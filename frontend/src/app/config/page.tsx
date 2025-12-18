'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Save, AlertTriangle, Loader2 } from 'lucide-react';

export default function ConfigPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [paths, setPaths] = useState({ incomingPath: '', successPath: '', failedPath: '' });
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            const data = await api.get('/config');
            setPaths(data);
        } catch (e) {
            console.error(e);
            setMessage({ type: 'error', text: 'Failed to load configuration' });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            await api.put('/config', paths);
            setMessage({ type: 'success', text: 'Configuration saved successfully. System paths updated.' });
        } catch (e) {
            console.error(e);
            setMessage({ type: 'error', text: 'Failed to save configuration.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading configuration...</div>;

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <header>
                <h1 className="text-2xl font-bold text-slate-900">System Configuration</h1>
                <p className="text-slate-500">Manage file system storage paths.</p>
            </header>

            <form onSubmit={handleSave} className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 space-y-6">
                <div className="bg-amber-50 text-amber-800 p-4 rounded-lg flex items-start text-sm">
                    <AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0" />
                    <p>
                        Changing these paths will require the system to have write permissions to the new directories.
                        Existing messages in old directories will not be moved automatically.
                    </p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Incoming Messages Path</label>
                        <input
                            type="text"
                            value={paths.incomingPath}
                            onChange={(e) => setPaths({ ...paths, incomingPath: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <p className="text-xs text-slate-400 mt-1">Directory for new message persistence.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Success Path</label>
                        <input
                            type="text"
                            value={paths.successPath}
                            onChange={(e) => setPaths({ ...paths, successPath: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Failed Path</label>
                        <input
                            type="text"
                            value={paths.failedPath}
                            onChange={(e) => setPaths({ ...paths, failedPath: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {message.text}
                    </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
}
