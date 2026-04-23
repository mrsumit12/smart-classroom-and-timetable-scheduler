import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// ... Keep your existing GET, POST, and DELETE functions ...

export async function GET() {
    const rooms = await prisma.room.findMany();
    return NextResponse.json(rooms);
}

export async function POST(request: Request) {
    const body = await request.json();
    const room = await prisma.room.create({
        data: { name: body.name, capacity: parseInt(body.capacity), type: body.type }
    });
    return NextResponse.json(room);
}

// --- ADDED PUT FUNCTION FOR EDITING ---
export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, name, capacity, type } = body;
        const updated = await prisma.room.update({
            where: { id },
            data: { name, capacity: parseInt(capacity), type }
        });
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    await prisma.room.delete({ where: { id: id! } });
    return NextResponse.json({ message: 'Deleted' });
}