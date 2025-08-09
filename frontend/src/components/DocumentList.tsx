import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DocumentListProps {
  projectId: number;
}

export function DocumentList({ projectId }: DocumentListProps) {
  // TODO: Implement document fetching, display, and upload logic here
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documents</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Document list for project {projectId} will be implemented here.</p>
        {/* Placeholder for document list and upload form */}
        <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-500">Document upload and display area</p>
        </div>
      </CardContent>
    </Card>
  );
}
