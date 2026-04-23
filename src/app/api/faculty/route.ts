import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
    const faculty = await prisma.faculty.findMany({
        include: { courses: true }
    });
    return NextResponse.json(faculty);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email } = body;
        const faculty = await prisma.faculty.create({ data: { name, email } });
        return NextResponse.json(faculty);
    } catch (error) {
        return NextResponse.json({ error: 'Error creating faculty' }, { status: 500 });
    }
}

// --- ADDED PUT FUNCTION FOR EDITING ---
export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, name, email } = body;
        const updated = await prisma.faculty.update({
            where: { id },
            data: { name, email }
        });
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        await prisma.faculty.delete({ where: { id } });
        return NextResponse.json({ message: 'Deleted' });
    } catch (error) {
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}