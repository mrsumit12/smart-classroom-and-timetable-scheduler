'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';

export function CourseManager() {
    const [courses, setCourses] = useState<any[]>([]);
    const [faculties, setFaculties] = useState<any[]>([]);
    const [batches, setBatches] = useState<any[]>([]);
    const [mounted, setMounted] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Form States
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [credits, setCredits] = useState('3');
    const [facultyId, setFacultyId] = useState('');
    const [batchId, setBatchId] = useState('');

    useEffect(() => {
        setMounted(true);
        fetchData();
    }, []);

    async function fetchData() {
        try {
            const [cRes, fRes, bRes] = await Promise.all([
                fetch('/api/courses'),
                fetch('/api/faculty'),
                fetch('/api/batches')
            ]);
            if (cRes.ok) setCourses(await cRes.json());
            if (fRes.ok) setFaculties(await fRes.json());
            if (bRes.ok) setBatches(await bRes.json());
        } catch (e) { console.error("Fetch error:", e); }
    }

    const startEdit = (c: any) => {
        setEditingId(c.id);
        setName(c.name);
        setCode(c.code);
        setCredits(c.credits.toString());
        setFacultyId(c.facultyId || '');
        setBatchId(c.batchId || '');
    };

    const cancelEdit = () => {
        setEditingId(null);
        setName(''); setCode(''); setCredits('3'); setFacultyId(''); setBatchId('');
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const method = editingId ? 'PUT' : 'POST';
        const body = { id: editingId, name, code, credits, facultyId, batchId };

        const res = await fetch('/api/courses', {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (res.ok) { cancelEdit(); fetchData(); }
    }

    // --- REFACTORED AND FIXED DELETE FUNCTION ---
    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this subject?')) return;

        try {
            // FIXED: Using backticks ` instead of ' to correctly send the ID
            const res = await fetch(`/api/courses?id=${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchData(); // Refresh list
            } else {
                const error = await res.json();
                alert(error.error || "Failed to delete subject. It might be assigned to a saved timetable.");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("An error occurred while deleting.");
        }
    }

    if (!mounted) return null;

    return (
        <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow">
                <h2 className="text-lg font-medium mb-4 text-gray-900">{editingId ? 'Edit Subject' : 'Add Subject'}</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="rounded-md border p-2 text-gray-900" placeholder="Subject Name" value={name} onChange={e => setName(e.target.value)} />
                    <input className="rounded-md border p-2 text-gray-900" placeholder="Subject Code" value={code} onChange={e => setCode(e.target.value)} />
                    
                    <div className="flex gap-4">
                        <input className="w-24 rounded-md border p-2 text-gray-900" type="number" placeholder="Credits" value={credits} onChange={e => setCredits(e.target.value)} />
                        <select className="flex-1 rounded-md border p-2 bg-white text-gray-900" value={facultyId} onChange={e => setFacultyId(e.target.value)}>
                            <option value="">Assign Faculty</option>
                            {faculties.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                    </div>

                    <select className="rounded-md border p-2 bg-white text-gray-900" value={batchId} onChange={e => setBatchId(e.target.value)}>
                        <option value="">Assign to Batch (Student Group)</option>
                        {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>

                    <div className="md:col-span-2 flex justify-end gap-2">
                        {editingId && <button type="button" onClick={cancelEdit} className="bg-gray-100 px-4 py-2 rounded-md text-gray-600">Cancel</button>}
                        <button type="submit" className="bg-indigo-600 text-white px-8 py-2 rounded-md hover:bg-indigo-700">
                            {editingId ? 'Update Subject' : 'Add Subject'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="rounded-lg bg-white shadow overflow-hidden">
                <div className="px-6 py-4 border-b font-medium text-gray-900 text-left">Subject List</div>
                <ul className="divide-y">
                    {courses.map((course) => (
                        <li key={course.id} className="flex items-center justify-between px-6 py-4">
                            <div className="flex items-center text-left">
                                <div className="h-10 w-10 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">{course.code}</div>
                                <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{course.name}</div>
                                    <div className="text-xs text-gray-500">
                                        {course.credits} hrs/week • {course.batch?.name || 'No Batch'} • {course.faculty?.name || 'No Faculty'}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => startEdit(course)} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full">
                                    <Pencil className="h-5 w-5" />
                                </button>
                                {/* UPDATED ONCLICK CALL */}
                                <button onClick={() => handleDelete(course.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full">
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}