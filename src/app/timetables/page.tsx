'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
    Calendar, 
    Trash2, 
    ShieldCheck, 
    Clock, 
    Eye, 
    AlertCircle, 
    CheckCircle, 
    FileText 
} from 'lucide-react';

export default function TimetableDashboard() {
    const [timetables, setTimetables] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    // 1. Initial Fetch
    useEffect(() => { 
        setMounted(true);
        fetchTimetables(); 
    }, []);

    async function fetchTimetables() {
        try {
            const res = await fetch('/api/timetable');
            if (res.ok) {
                const data = await res.json();
                setTimetables(data);
            }
        } catch (error) {
            console.error("Failed to load saved schedules:", error);
        } finally {
            setLoading(false);
        }
    }

    // 2. Handle Status Change (Draft -> Approved)
    async function updateStatus(id: string, newStatus: string) {
        try {
            const res = await fetch('/api/timetable', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus }),
            });
            if (res.ok) fetchTimetables();
        } catch (error) {
            console.error("Update failed:", error);
        }
    }

    // 3. Handle Deletion
    async function deleteTimetable(id: string) {
        if (!confirm('Are you sure you want to permanently delete this version? This cannot be undone.')) return;
        try {
            const res = await fetch(`/api/timetable?id=${id}`, { method: 'DELETE' });
            if (res.ok) fetchTimetables();
        } catch (error) {
            console.error("Delete failed:", error);
        }
    }

    // Prevents Next.js Hydration errors
    if (!mounted) return null;

    return (
        <div className="space-y-6 max-w-6xl mx-auto py-8 px-4">
            {/* Header Section */}
            <div className="text-left border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-bold text-gray-900">Saved Schedules</h1>
                <p className="text-gray-500 text-sm mt-1">Review, approve, and manage generated academic timetables.</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <div className="text-center py-12 text-gray-900 font-medium animate-pulse">
                        Fetching schedules from database...
                    </div>
                ) : timetables.length === 0 ? (
                    <div className="bg-white p-16 rounded-xl border-2 border-dashed border-gray-200 text-center">
                        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">No versions found</h3>
                        <p className="text-gray-500">Go to the "Generate" page to create your first schedule.</p>
                    </div>
                ) : (
                    timetables.map((t) => (
                        <div key={t.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-center justify-between hover:border-indigo-300 transition-all">
                            {/* Left Side: Info */}
                            <div className="flex items-center gap-5 w-full md:w-auto">
                                <div className={`p-4 rounded-xl ${t.status === 'APPROVED' ? 'bg-green-50 text-green-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                    {t.status === 'APPROVED' ? <ShieldCheck className="h-7 w-7" /> : <Clock className="h-7 w-7" />}
                                </div>
                                <div className="text-left">
                                    <h3 className="text-lg font-bold text-gray-900">{t.name}</h3>
                                    <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> 
                                            {new Date(t.createdAt).toLocaleDateString()}
                                        </span>
                                        <span>Fitness: <b className="text-indigo-600">{(t.fitnessScore || 0).toFixed(0)}</b></span>
                                        <span>Classes: <b className="text-gray-900">{t._count?.slots || 0}</b></span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side: Actions */}
                            <div className="flex items-center gap-3 mt-4 md:mt-0 w-full md:w-auto justify-end">
                                {/* View Grid Button */}
                                <Link 
                                    href={`/timetables/${t.id}`}
                                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-900 px-4 py-2 text-sm font-bold border border-indigo-100 rounded-lg hover:bg-indigo-50 transition-all"
                                >
                                    <Eye className="h-4 w-4" /> View Grid
                                </Link>

                                {/* Approval Toggle */}
                                {t.status === 'DRAFT' ? (
                                    <button 
                                        onClick={() => updateStatus(t.id, 'APPROVED')}
                                        className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-sm"
                                    >
                                        Approve
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => updateStatus(t.id, 'DRAFT')}
                                        className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center gap-1"
                                    >
                                        <AlertCircle className="h-3 w-3" /> Revoke
                                    </button>
                                )}
                                
                                {/* Status Indicator */}
                                <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                    t.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                    {t.status}
                                </div>

                                {/* Delete Button */}
                                <button 
                                    onClick={() => deleteTimetable(t.id)}
                                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete this schedule"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}