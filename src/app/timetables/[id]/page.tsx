'use client';

import { useState, useEffect, use as reactUse } from 'react';
import { TimetableGrid } from '@/components/TimetableGrid';
import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';

export default function ViewTimetable({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = reactUse(params);
    const id = resolvedParams.id;

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        async function fetchDetails() {
            try {
                const res = await fetch(`/api/timetable/${id}`);
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [id]);

    if (!mounted) return null;
    if (loading) return <div className="p-20 text-center text-gray-900 font-bold">Loading schedule grid...</div>;
    if (!data) return <div className="p-20 text-center text-red-600 font-bold">Schedule not found.</div>;

    return (
        <div className="space-y-6 max-w-7xl mx-auto py-8 px-4">
            {/* Header Section - Hidden during printing */}
            <div className="flex items-center justify-between border-b pb-4 print:hidden">
                <div className="flex items-center gap-4 text-left">
                    <Link href="/timetables" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </Link>
                    <div>
                        {/* CHANGED: Replaces "Semester Schedule" with "Schedule" */}
                        <h1 className="text-2xl font-bold text-gray-900">
                            {data.name?.replace("Semester ", "") || "Schedule"}
                        </h1>
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                            data.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                            {data.status}
                        </span>
                    </div>
                </div>
                
                <div className="flex gap-2">
                    <button 
                        onClick={() => window.print()} 
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-bold text-gray-700 hover:bg-gray-50 shadow-sm transition-all"
                    >
                        <Printer className="h-4 w-4" /> Print Schedule
                    </button>
                </div>
            </div>

            {/* Print Title - Only visible on the printed PDF */}
            <div className="hidden print:block text-center mb-4">
                <h1 className="text-xl font-bold text-black">
                    {data.name?.replace("Semester ", "") || "Schedule"}
                </h1>
            </div>

            {/* Render the Grid */}
            <div className="print:m-0 print:p-0">
                <TimetableGrid schedule={data.schedule} />
            </div>

            {/* Global Print Styles to ensure one-page fit */}
            <style jsx global>{`
                @media print {
                    /* Force landscape and small margins */
                    @page {
                        size: A4 landscape;
                        margin: 5mm;
                    }
                    /* Remove sidebar/scrolling layout constraints */
                    body, main, div {
                        background: white !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: visible !important;
                        width: 100% !important;
                    }
                    /* Ensure text is dark and backgrounds show up */
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}</style>
        </div>
    );
}