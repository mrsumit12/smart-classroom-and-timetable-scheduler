import { RoomManager } from '@/components/RoomManager';

export default function RoomsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Manage Rooms</h1>
            <RoomManager />
        </div>
    );
}
