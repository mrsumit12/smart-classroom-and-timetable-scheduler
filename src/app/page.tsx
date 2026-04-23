import { prisma } from '@/lib/db';
import { Users, BookOpen, Building2, Calendar, Users2 } from 'lucide-react';
import Link from 'next/link';

async function getStats() {
  const facultyCount = await prisma.faculty.count();
  const courseCount = await prisma.course.count();
  const roomCount = await prisma.room.count();
  const timetableCount = await prisma.timetable.count();
  const batchCount = await prisma.batch.count(); // Added this

  return { facultyCount, courseCount, roomCount, timetableCount, batchCount };
}

export default async function Home() {
  const stats = await getStats();

  const cards = [
    { name: 'Total Faculty', value: stats.facultyCount, icon: Users, href: '/manage/faculty', color: 'bg-blue-600' },
    { name: 'Total Batches', value: stats.batchCount, icon: Users2, href: '/batches', color: 'bg-indigo-600' },
    { name: 'Total Courses', value: stats.courseCount, icon: BookOpen, href: '/manage/courses', color: 'bg-emerald-600' },
    { name: 'Total Rooms', value: stats.roomCount, icon: Building2, href: '/manage/rooms', color: 'bg-amber-500' },
    { 
      name: 'Generated Timetables', 
      value: stats.timetableCount, 
      icon: Calendar, 
      href: '/timetables', // FIXED: Changed /schedules to /timetables
      color: 'bg-violet-600' 
    },
  ];

  return (
    <div className="space-y-8 p-4">
      <div className="text-left">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of the Smart Timetable Management System</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.name} href={card.href} className="block group">
              <div className="overflow-hidden rounded-xl bg-white border border-gray-100 shadow-sm transition-all hover:shadow-md hover:border-indigo-300">
                <div className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color} text-white shadow-lg`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1 text-left">
                      <dl>
                        <dt className="truncate text-xs font-bold text-gray-400 uppercase tracking-wider">{card.name}</dt>
                        <dd>
                          <div className="text-2xl font-black text-gray-900">{card.value}</div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl bg-white p-8 border border-gray-100 shadow-sm text-left">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/generate"
            className="inline-flex items-center rounded-lg bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
          >
            Generate New Timetable
          </Link>
          <Link
            href="/manage/faculty"
            className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
          >
            Add Faculty
          </Link>
          <Link
            href="/batches"
            className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
          >
            Manage Batches
          </Link>
        </div>
      </div>
    </div>
  );
}