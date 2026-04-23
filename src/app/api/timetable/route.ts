import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const timetables = await prisma.timetable.findMany({
            include: {
                _count: { select: { slots: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(timetables);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { timetable, fitness, name } = await request.json();
        const saved = await prisma.timetable.create({
            data: {
                name: name || `Schedule ${new Date().toLocaleDateString()}`,
                fitnessScore: fitness,
                status: "DRAFT", // New ones start as Draft
                slots: {
                    create: timetable.map((item: any) => ({
                        courseId: item.course.originalId || item.course.id,
                        roomId: item.room.id,
                        day: item.slot.day,
                        startTime: item.slot.startTime,
                        endTime: item.slot.endTime,
                    }))
                }
            }
        });
        return NextResponse.json(saved);
    } catch (error) {
        return NextResponse.json({ error: 'Save failed' }, { status: 500 });
    }
}

// Update Status (DRAFT -> APPROVED) or Delete
export async function PUT(request: Request) {
    try {
        const { id, status } = await request.json();
        const updated = await prisma.timetable.update({
            where: { id },
            data: { status }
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
        await prisma.timetable.delete({ where: { id: id! } });
        return NextResponse.json({ message: 'Deleted' });
    } catch (error) {
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}