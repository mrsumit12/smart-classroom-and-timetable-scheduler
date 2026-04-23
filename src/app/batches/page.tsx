import { BatchManager } from "@/components/BatchManager";

export default function BatchesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Student Batches</h1>
      </div>
      
      {/* This pulls in the component you built in Step 2 */}
      <BatchManager />
    </div>
  );
}