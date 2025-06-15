
import DashboardHeader from "@/components/DashboardHeader";
import { Button } from "@/components/ui/button";

const Projects = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8">
        <div className="max-w-3xl mx-auto py-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">All Projects</h2>
            <Button variant="default">Add New Project</Button>
          </div>
          <div className="mt-8 text-muted-foreground">
            <p>Your detailed list of all active, scheduled, and completed projects will appear here in the next iteration.</p>
            <p className="mt-2">Drill down, filter, and view project details coming soon!</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Projects;
