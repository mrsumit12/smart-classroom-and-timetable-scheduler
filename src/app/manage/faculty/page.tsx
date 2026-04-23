import { FacultyManager } from '@/components/FacultyManager';

export default function FacultyPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Manage Faculty</h1>
            <FacultyManager />
        </div>
    );
}
