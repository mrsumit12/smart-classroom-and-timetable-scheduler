'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  DoorOpen, 
  Users2, 
  Calendar, 
  CalendarDays,
  UserCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Faculty', href: '/manage/faculty', icon: Users },
    { name: 'Batches', href: '/batches', icon: Users2 },
    { name: 'Courses', href: '/manage/courses', icon: BookOpen },
    { name: 'Rooms', href: '/manage/rooms', icon: DoorOpen },
    { name: 'Generate', href: '/generate', icon: Calendar },
    { name: 'Saved Schedules', href: '/timetables', icon: CalendarDays },
  ];

  return (
    /* ADDED 'print:hidden' HERE */
    <div className="flex h-full w-64 flex-col bg-[#0f172a] text-white print:hidden">
      {/* Logo Section */}
      <div className="flex h-20 items-center px-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Smart Timetable</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon className={cn(
                "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                isActive ? "text-white" : "text-slate-400 group-hover:text-white"
              )} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Profile Section */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-800 transition-colors cursor-pointer group">
          <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600 group-hover:border-indigo-500">
            <UserCircle className="h-6 w-6 text-slate-400 group-hover:text-indigo-400" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-semibold text-white">Admin</span>
            <span className="text-xs text-slate-500 group-hover:text-slate-400">View Profile</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}