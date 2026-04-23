'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';

export function FacultyManager() {
    const [faculty, setFaculty] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');

    useEffect(() => { setMounted(true); fetchFaculty(); }, []);

    async function fetchFaculty() {
        try {
            const res = await fetch('/api/faculty');
            if (res.ok) setFaculty(await res.json());
        } catch (error) { console.error(error); } finally { setLoading(false); }
    }

    const handleEdit = (f: any) => {
        setEditingId(f.id);
        setNewName(f.name);
        setNewEmail(f.email);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setNewName('');
        setNewEmail('');
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const method = editingId ? 'PUT' : 'POST';
        const body = editingId ? { id: editingId, name: newName, email: newEmail } : { name: newName, email: newEmail };

        const res = await fetch('/api/faculty', {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (res.ok) { cancelEdit(); fetchFaculty(); }
    }

    async function handleDelete(id: string) {
        if (!confirm('Delete this faculty?')) return;
        const res = await fetch(`/api/faculty?id=${id}`, { method: 'DELETE' });
        if (res.ok) fetchFaculty();
    }

    if (!mounted) return null;

    return (
        <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow">
                <h2 className="text-lg font-medium text-gray-900">{editingId ? 'Edit Faculty' : 'Add Faculty'}</h2>
                <form onSubmit={handleSubmit} className="mt-4 flex gap-4">
                    <input className="flex-1 rounded-md border p-2 text-gray-900" placeholder="Name" value={newName} onChange={e => setNewName(e.target.value)} />
                    <input className="flex-1 rounded-md border p-2 text-gray-900" placeholder="Email" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center hover:bg-indigo-700">
                        {editingId ? 'Update' : <><Plus className="mr-2 h-4 w-4" /> Add</>}
                    </button>
                    {editingId && <button type="button" onClick={cancelEdit} className="bg-gray-100 p-2 rounded-md"><X className="h-5 w-5 text-gray-600"/></button>}
                </form>
            </div>

            <div className="rounded-lg bg-white shadow overflow-hidden">
                <div className="px-6 py-4 border-b font-medium text-gray-900 text-left">Faculty List</div>
                <ul className="divide-y divide-gray-200">
                    {loading ? <li className="p-4 text-center">Loading...</li> : faculty.map((f) => (
                        <li key={f.id} className="flex items-center justify-between px-6 py-4">
                            <div className="flex items-center text-left">
                                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600 uppercase">{f.name.charAt(0)}</div>
                                <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{f.name}</div>
                                    <div className="text-sm text-gray-500">{f.email}</div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => handleEdit(f)} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full"><Pencil className="h-5 w-5" /></button>
                                <button onClick={() => handleDelete(f.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full"><Trash2 className="h-5 w-5" /></button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}