'use client';

import { useState, useEffect } from 'react';
import { Play, Save, Settings, Filter } from 'lucide-react';
import { TimetableGrid } from '@/components/TimetableGrid';

export default function GeneratePage() {
    const [result, setResult] = useState<any>(null);
    const [batches, setBatches] = useState<any[]>([]);
    const [selectedBatchId, setSelectedBatchId] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [targetCredits, setTargetCredits] = useState(30);

    // Fetch batches to allow the user to filter the generated view
    useEffect(() => {
        fetch('/api/batches')
            .then(res => res.json())
            .then(data => setBatches(data))
            .catch(err => console.error("Error fetching batches:", err));
    }, []);

    async function handleGenerate() {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetCredits: Number(targetCredits) }),
            });

            const data = await res.json();

            if (res.ok) {
                setResult(data);
            } else {
                setError(data.error || 'Generation failed');
            }
        } catch (err) {
            setError('Failed to connect to the server');
        } finally {
            setLoading(false);
        }
    }

    async function handleSave() {
        if (!result) return;
        const res = await fetch('/api/timetable', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                timetable: result.timetable,
                fitness: result.fitness,
                // Changed from "Semester Schedule" to "Schedule"
                name: `Schedule (${targetCredits} hrs)` 
            }),
        });
        if (res.ok) alert('Timetable saved successfully!');
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto py-8 px-4">
            <h1 className="text-2xl font-bold text-gray-900 text-left">Generate Timetable</h1>

            {/* Input Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col text-left">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Target Weekly Hours</label>
                        <div className="flex items-center gap-2">
                            <Settings className="h-4 w-4 text-gray-400" />
                            <input 
                                type="number"
                                value={targetCredits}
                                onChange={(e) => setTargetCredits(parseInt(e.target.value) || 0)}
                                className="w-24 border-b-2 border-gray-200 focus:border-indigo-600 outline-none p-1 text-gray-900 font-bold text-lg"
                            />
                        </div>
                    </div>
                    <div className="hidden sm:block border-l h-10 border-gray-100"></div>
                    <p className="text-sm text-gray-500 max-w-xs text-left">
                        Specify total hours to schedule across all batches.
                    </p>
                </div>

                <button 
                    onClick={handleGenerate}
                    disabled={loading}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold flex items-center shadow-lg hover:bg-indigo-700 disabled:bg-gray-400 transition-all"
                >
                    <Play className="mr-2 h-5 w-5 fill-current" />
                    {loading ? 'Processing...' : 'Start Generation'}
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded text-left">
                    <p className="text-red-700 font-bold">Error</p>
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {result && (
                <div className="space-y-4">
                    {/* FILTER TOOLBAR - Fitness Score Removed */}
                    <div className="bg-white p-4 rounded-lg border shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-gray-500">
                                <Filter className="h-4 w-4" />
                                <span className="text-sm font-bold uppercase">View By Batch:</span>
                            </div>
                            <select 
                                className="border rounded-md p-2 text-gray-900 bg-gray-50 font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                                value={selectedBatchId}
                                onChange={(e) => setSelectedBatchId(e.target.value)}
                            >
                                <option value="">Full Institute View (Overlapping)</option>
                                {batches.map(b => (
                                    <option key={b.id} value={b.id}>{b.name} Schedule</option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            {/* The Fitness Score section was here and has been removed */}
                            <button 
                                onClick={handleSave}
                                className="bg-green-600 text-white px-6 py-2 rounded-md font-bold hover:bg-green-700 flex items-center shadow-sm transition-colors"
                            >
                                <Save className="mr-2 h-4 w-4" /> Save Timetable
                            </button>
                        </div>
                    </div>
                    
                    <TimetableGrid 
                        schedule={result.timetable} 
                        selectedBatchId={selectedBatchId} 
                    />
                </div>
            )}
        </div>
    );
}