'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, X, Users } from 'lucide-react';

export function BatchManager() {
    const [batches, setBatches] = useState<any[]>([]);
    const [mounted, setMounted] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    
    const [name, setName] = useState('');
    const [studentCount, setStudentCount] = useState('');

    useEffect(() => {
        setMounted(true);
        fetchBatches();
    }, []);

    async function fetchBatches() {
        const res = await fetch('/api/batches');
        if (res.ok) setBatches(await res.json());
    }

    const startEdit = (batch: any) => {
        setEditingId(batch.id);
        setName(batch.name);
        setStudentCount(batch.studentCount.toString());
    };

    const cancelEdit = () => {
        setEditingId(null);
        setName('');
        setStudentCount('');
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const method = editingId ? 'PUT' : 'POST';
        const body = editingId ? { id: editingId, name, studentCount } : { name, studentCount };

        const res = await fetch('/api/batches', {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (res.ok) {
            cancelEdit();
            fetchBatches();
        }
    }

    if (!mounted) return null;

    return (
        <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow">
                <h2 className="text-lg font-medium mb-4 text-gray-900">
                    {editingId ? 'Edit Batch' : 'Add Student Batch'}
                </h2>
                <form onSubmit={handleSubmit} className="flex gap-4">
                    <input 
                        className="flex-1 rounded-md border p-2 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="e.g. Mechanical-Year-1" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                    />
                    <input 
                        className="w-32 rounded-md border p-2 text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="Students" 
                        type="number"
                        value={studentCount} 
                        onChange={e => setStudentCount(e.target.value)} 
                    />
                    <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-md flex items-center hover:bg-indigo-700">
                        {editingId ? 'Update' : <><Plus className="mr-2 h-4 w-4" /> Add</>}
                    </button>
                    {editingId && <button onClick={cancelEdit} className="bg-gray-100 p-2 rounded-md"><X className="h-5 w-5 text-gray-600"/></button>}
                </form>
            </div>

            <div className="rounded-lg bg-white shadow overflow-hidden">
                <div className="px-6 py-4 border-b font-medium text-gray-900 text-left">Student Batches</div>
                <ul className="divide-y">
                    {batches.map((batch) => (
                        <li key={batch.id} className="flex items-center justify-between px-6 py-4">
                            <div className="flex items-center text-left">
                                <div className="h-10 w-10 rounded bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs"><Users className="h-4 w-4"/></div>
                                <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{batch.name}</div>
                                    <div className="text-xs text-gray-500">{batch.studentCount} Students</div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => startEdit(batch)} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full"><Pencil className="h-5 w-5"/></button>
                                <button onClick={async () => { if(confirm('Delete?')){ await fetch(`/api/batches?id=${batch.id}`, {method:'DELETE'}); fetchBatches(); }}} className="text-red-500 hover:bg-red-50 p-2 rounded-full"><Trash2 className="h-5 w-5"/></button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}