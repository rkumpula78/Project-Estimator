import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface TaskListProps {
  projectId: number;
}

export function TaskList({ projectId }: TaskListProps) {
  // TODO: Implement task fetching, display, and management logic here
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Project Tasks</CardTitle>
        <Button variant="outline" size="sm">
          <PlusCircle className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </CardHeader>
      <CardContent>
        <p>Task list for project {projectId} will be implemented here.</p>
        {/* Placeholder for task list */}
        <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-500">Task display and management area</p>
        </div>
      </CardContent>
    </Card>
  );
}
