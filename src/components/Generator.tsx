'use client';

import { useState } from 'react';
import { Play, Save, RefreshCw } from 'lucide-react';
import { TimetableGrid } from './TimetableGrid';

export function Generator() {
    const [generating, setGenerating] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    async function handleGenerate() {
        setGenerating(true);
        setError('');
        setResult(null);

        try {
            const res = await fetch('/api/generate', { method: 'POST' });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Generation failed');
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setGenerating(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between rounded-lg bg-white p-6 shadow">
                <div>
                    <h2 className="text-lg font-medium text-gray-900">Timetable Generation</h2>
                    <p className="text-sm text-gray-500">Run the Genetic Algorithm to produce a new schedule.</p>
                </div>
                <button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    {generating ? (
                        <>
                            <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Play className="mr-2 h-5 w-5" />
                            Start Generation
                        </>
                    )}
                </button>
            </div>

            {error && (
                <div className="rounded-md bg-red-50 p-4">
                    <div className="flex">
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">Error</h3>
                            <div className="mt-2 text-sm text-red-700">
                                <p>{error}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {result && (
                <div className="space-y-6">
                    <div className="rounded-lg bg-green-50 p-4 border border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-medium text-green-900">Generation Successful</h3>
                                <p className="text-sm text-green-700">Fitness Score: {result.fitness}</p>
                            </div>
                            <button className="inline-flex items-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700">
                                <Save className="mr-2 h-4 w-4" />
                                Save Timetable
                            </button>
                        </div>
                    </div>

                    <div className="rounded-lg bg-white p-6 shadow overflow-hidden">
                        <TimetableGrid schedule={result.timetable} />
                    </div>
                </div>
            )}
        </div>
    );
}
