'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';

export function RoomManager() {
    const [rooms, setRooms] = useState<any[]>([]);
    const [mounted, setMounted] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Form States
    const [name, setName] = useState('');
    const [capacity, setCapacity] = useState('');
    const [type, setType] = useState('LECTURE');

    useEffect(() => {
        setMounted(true);
        fetchRooms();
    }, []);

    async function fetchRooms() {
        try {
            const res = await fetch('/api/rooms');
            if (res.ok) {
                const data = await res.json();
                setRooms(data);
            }
        } catch (error) { console.error(error); }
    }

    const startEdit = (room: any) => {
        setEditingId(room.id);
        setName(room.name);
        setCapacity(room.capacity.toString());
        setType(room.type);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setName('');
        setCapacity('');
        setType('LECTURE');
    };

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this room?')) return;
        const res = await fetch(`/api/rooms?id=${id}`, { method: 'DELETE' });
        if (res.ok) fetchRooms();
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!name || !capacity) return;

        const method = editingId ? 'PUT' : 'POST';
        const body = editingId 
            ? { id: editingId, name, capacity, type } 
            : { name, capacity, type };

        const res = await fetch('/api/rooms', {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (res.ok) {
            cancelEdit();
            fetchRooms();
        }
    }

    if (!mounted) return null;

    return (
        <div className="space-y-6">
            {/* Form Section */}
            <div className="rounded-lg bg-white p-6 shadow">
                <h2 className="text-lg font-medium mb-4 text-gray-900">
                    {editingId ? 'Edit Room' : 'Add Room'}
                </h2>
                <form onSubmit={handleSubmit} className="flex gap-4">
                    <input 
                        className="flex-1 rounded-md border p-2 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="Room Name" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                    />
                    <input 
                        className="w-24 rounded-md border p-2 text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="30" 
                        type="number"
                        value={capacity} 
                        onChange={e => setCapacity(e.target.value)} 
                    />
                    <select 
                        className="rounded-md border p-2 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        value={type} 
                        onChange={e => setType(e.target.value)}
                    >
                        <option value="LECTURE">Lecture</option>
                        <option value="LAB">Lab</option>
                    </select>
                    <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-md flex items-center hover:bg-indigo-700 transition-colors">
                        {editingId ? 'Update' : <><Plus className="mr-2 h-4 w-4" /> Add</>}
                    </button>
                    {editingId && (
                        <button type="button" onClick={cancelEdit} className="bg-gray-100 p-2 rounded-md hover:bg-gray-200">
                            <X className="h-5 w-5 text-gray-600" />
                        </button>
                    )}
                </form>
            </div>

            {/* List Section */}
            <div className="rounded-lg bg-white shadow overflow-hidden">
                <div className="px-6 py-4 border-b font-medium text-gray-900 text-left">Room List</div>
                <ul className="divide-y">
                    {rooms.map((room) => (
                        <li key={room.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center text-left">
                                <div className="h-10 w-10 rounded bg-yellow-100 text-yellow-700 flex items-center justify-center font-bold text-xs">
                                    {room.capacity}
                                </div>
                                <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{room.name}</div>
                                    <div className="text-xs text-gray-500 uppercase">{room.type}</div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => startEdit(room)}
                                    className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded-full transition-colors"
                                >
                                    <Pencil className="h-5 w-5" />
                                </button>
                                <button 
                                    onClick={() => handleDelete(room.id)}
                                    className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-full transition-colors"
                                >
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