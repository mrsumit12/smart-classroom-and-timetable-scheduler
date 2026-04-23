import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const timetable = await prisma.timetable.findUnique({
            where: { id: params.id },
            include: {
                slots: {
                    include: {
                        course: { include: { faculty: true } },
                        room: true
                    }
                }
            }
        });

        if (!timetable) {
            return NextResponse.json({ error: 'Timetable not found' }, { status: 404 });
        }

        // Format data to match our Grid component's expectations
        const formattedSchedule = timetable.slots.map(slot => ({
            course: slot.course,
            room: slot.room,
            slot: {
                day: slot.day,
                startTime: slot.startTime,
                endTime: slot.endTime
            }
        }));

        return NextResponse.json({
            name: timetable.name,
            status: timetable.status,
            schedule: formattedSchedule
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch details' }, { status: 500 });
    }
}