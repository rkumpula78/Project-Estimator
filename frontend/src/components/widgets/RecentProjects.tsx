
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

/** Exported so it can be used in pages and other widgets */
export interface RecentProject {
  id: string;
  name: string;
  client: string;
  status: "Active" | "Completed" | "Delayed";
  profitMargin: string;
  startDate: string;
  endDate?: string;
}

export function RecentProjects({ projects }: { projects: RecentProject[] }) {
  const navigate = useNavigate();
  return (
    <Card className="w-full shadow-xl animate-fade-in">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">Recent Projects</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-muted-foreground font-medium">
                <th className="text-left py-2 px-2">Project</th>
                <th className="text-left py-2 px-2">Client</th>
                <th className="text-left py-2 px-2">Status</th>
                <th className="text-left py-2 px-2">Profit Margin</th>
                <th className="text-left py-2 px-2">Start Date</th>
                <th className="text-left py-2 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-b even:bg-muted/20">
                  <td className="py-2 px-2">{p.name}</td>
                  <td className="py-2 px-2">{p.client}</td>
                  <td className="py-2 px-2">
                    <span className={
                      p.status === "Active"
                        ? "bg-green-100 text-green-700 px-2 py-1 rounded-full"
                        : p.status === "Completed"
                        ? "bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                        : "bg-red-100 text-red-700 px-2 py-1 rounded-full"
                    }>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-2 px-2">{p.profitMargin}</td>
                  <td className="py-2 px-2">{p.startDate}</td>
                  <td className="py-2 px-2 flex gap-1">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => navigate(`/projects/${p.id}`)}
                    >
                      <CalendarCheck size={18} />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => navigate(`/projects/${p.id}`)}
                    >
                      <FileText size={18} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end mt-2">
          <Button asChild variant="link">
            <a href="/projects">View All Projects</a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
