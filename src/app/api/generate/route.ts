import { prisma } from '@/lib/db';
import { GeneticAlgorithm, InputData } from '@/lib/genetic_algorithm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        // 1. Safe Body Parsing
        const body = await request.json().catch(() => ({}));
        const targetCredits = Number(body.targetCredits) || 30;

        // 2. Fetch Data with Relationships
        const courses = await prisma.course.findMany({ 
            include: { faculty: true, batch: true } 
        });
        const rooms = await prisma.room.findMany();

        // 3. Validation
        if (courses.length === 0 || rooms.length === 0) {
            return NextResponse.json({ 
                error: 'Database incomplete. Please add at least one course and one room.' 
            }, { status: 400 });
        }

        const totalAvailableCredits = courses.reduce((sum, c) => sum + (c.credits || 0), 0);
        if (totalAvailableCredits < targetCredits) {
            return NextResponse.json({ 
                error: `Insufficient Course Credits! You requested ${targetCredits} hours, but only ${totalAvailableCredits} hours are defined in "Manage Courses".` 
            }, { status: 400 });
        }

        // 4. Define Slot Grid (Monday to Saturday, 9 AM - 5 PM)
        const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
        const timeConfigs = [
            { start: '09:00', end: '10:00' },
            { start: '10:00', end: '11:00' },
            { start: '11:00', end: '12:00' },
            // 12:00 - 13:00 is skipped globally for LUNCH BREAK
            { start: '13:00', end: '14:00' },
            { start: '14:00', end: '15:00' },
            { start: '15:00', end: '16:00' },
            { start: '16:00', end: '17:00' },
        ];

        const slots: any[] = [];
        days.forEach(day => {
            timeConfigs.forEach(slot => {
                slots.push({ day, startTime: slot.start, endTime: slot.end });
            });
        });

        // 5. Expand Courses based on Credits until Target is met
        const expandedCourses: any[] = [];
        courses.forEach(course => {
            const sessionsNeeded = course.credits || 1;
            for (let i = 0; i < sessionsNeeded; i++) {
                if (expandedCourses.length < targetCredits) {
                    expandedCourses.push({
                        ...course,
                        // Unique ID for the GA to treat each hour as a separate session
                        id: `${course.id}-session-${i}`, 
                        originalId: course.id 
                    });
                }
            }
        });

        // 6. Initialize and Run Genetic Algorithm
        const inputData: InputData = {
            courses: expandedCourses,
            rooms,
            slots
        };

        const ga = new GeneticAlgorithm(inputData);
        const bestSolution = ga.run(1000); 

        // 7. Format Result for Frontend
        const timetable = bestSolution.genes.map(gene => {
            const course = expandedCourses.find(c => c.id === gene.courseId);
            const room = rooms.find(r => r.id === gene.roomId);
            const slot = slots[gene.slotIndex];

            if (!course || !room || !slot) return null;

            return {
                course: {
                    id: course.originalId,
                    name: course.name,
                    code: course.code,
                    faculty: course.faculty,
                    batchId: course.batchId // THIS LINE FIXES THE FILTERING ISSUE
                },
                room: {
                    id: room.id,
                    name: room.name
                },
                slot: {
                    day: slot.day,
                    startTime: slot.startTime,
                    endTime: slot.endTime
                }
            };
        }).filter(Boolean);

        // 8. Return Final JSON
        return NextResponse.json({
            fitness: bestSolution.fitness,
            timetable,
            totalHours: timetable.length
        });

    } catch (error: any) {
        console.error("Critical Generation Error:", error);
        return NextResponse.json({ 
            error: error.message || 'The server encountered an error while running the algorithm.' 
        }, { status: 500 });
    }
}