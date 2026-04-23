import { CourseManager } from '@/components/CourseManager';

export default function CoursesPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Manage Courses</h1>
            <CourseManager />
        </div>
    );
}
