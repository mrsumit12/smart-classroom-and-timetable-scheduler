'use client';

interface Slot {
    day: string;
    startTime: string;
    endTime: string;
}

interface ScheduledClass {
    course: { 
        name: string; 
        code: string; 
        batchId?: string; 
        faculty: { name: string } | null 
    };
    room: { name: string };
    slot: Slot;
}

interface TimetableGridProps {
    schedule: ScheduledClass[];
    selectedBatchId?: string;
}

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const TIME_SLOTS = [
    { start: '09:00', end: '10:00' },
    { start: '10:00', end: '11:00' },
    { start: '11:00', end: '12:00' },
    { start: '12:00', end: '13:00', isBreak: true },
    { start: '13:00', end: '14:00' },
    { start: '14:00', end: '15:00' },
    { start: '15:00', end: '16:00' },
    { start: '16:00', end: '17:00' },
];

export function TimetableGrid({ schedule, selectedBatchId }: TimetableGridProps) {
    
    // Logic to find classes at a specific time
    const getCellData = (day: string, startTime: string) => {
        const matches = schedule.filter(
            (s) => s.slot.day.toUpperCase() === day.toUpperCase() && s.slot.startTime === startTime
        );

        if (selectedBatchId) {
            // Return only the class belonging to the selected batch
            const batchClass = matches.find(s => s.course.batchId === selectedBatchId);
            return { session: batchClass, totalAtTime: 1 };
        }

        // Return the first class found and the total count of overlapping classes
        return { session: matches[0], totalAtTime: matches.length };
    };

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 border-r">
                            Time / Day
                        </th>
                        {DAYS.map((day) => (
                            <th key={day} className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                                {day}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                    {TIME_SLOTS.map((slot) => {
                        if (slot.isBreak) {
                            return (
                                <tr key={slot.start} className="bg-gray-50">
                                    <td className="px-4 py-3 text-sm font-bold text-gray-900 border-r">{slot.start} - {slot.end}</td>
                                    <td colSpan={DAYS.length} className="text-center py-3 text-xs font-bold text-gray-400 uppercase tracking-[0.5em] italic">
                                        — Lunch Break —
                                    </td>
                                </tr>
                            );
                        }

                        return (
                            <tr key={slot.start} className="hover:bg-gray-50 transition-colors">
                                <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-700 border-r bg-gray-50/50">
                                    {slot.start} - {slot.end}
                                </td>
                                {DAYS.map((day) => {
                                    const { session, totalAtTime } = getCellData(day, slot.start);
                                    
                                    return (
                                        <td key={`${day}-${slot.start}`} className="p-2 border-l min-w-[150px] h-28 relative">
                                            {session ? (
                                                <div className="h-full rounded-md bg-indigo-50 p-2 border border-indigo-100 flex flex-col justify-center shadow-sm relative">
                                                    <div className="font-bold text-indigo-800 text-xs">{session.course?.code}</div>
                                                    <div className="text-[11px] font-medium text-gray-700 leading-tight my-1">
                                                        {session.course?.name}
                                                    </div>
                                                    <div className="flex justify-between items-end mt-auto">
                                                        <span className="text-[10px] font-bold text-indigo-400 bg-white px-1 rounded border border-indigo-50">
                                                            {session.room?.name}
                                                        </span>
                                                        <span className="text-[10px] text-gray-400 italic">
                                                            {session.course?.faculty?.name}
                                                        </span>
                                                    </div>
                                                    
                                                    {/* OVERLAP INDICATOR: Shows if other rooms are busy at this same time */}
                                                    {!selectedBatchId && totalAtTime > 1 && (
                                                        <div className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
                                                            +{totalAtTime - 1} more
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-gray-200">—</div>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}