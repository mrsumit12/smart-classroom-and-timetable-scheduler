import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
    // We include faculty and batch details so the UI can show them
    const courses = await prisma.course.findMany({
        include: { 
            faculty: true,
            batch: true 
        }
    });
    return NextResponse.json(courses);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, code, credits, facultyId, batchId } = body;

        const course = await prisma.course.create({
            data: {
                name,
                code,
                credits: parseInt(credits),
                facultyId: facultyId || null,
                batchId: batchId || null
            }
        });
        return NextResponse.json(course);
    } catch (error) {
        return NextResponse.json({ error: 'Error creating course' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, name, code, credits, facultyId, batchId } = body;
        
        const updated = await prisma.course.update({
            where: { id },
            data: {
                name,
                code,
                credits: parseInt(credits),
                facultyId: facultyId || null,
                batchId: batchId || null
            }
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
        await prisma.course.delete({ where: { id: id! } });
        return NextResponse.json({ message: 'Deleted' });
    } catch (error) {
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}