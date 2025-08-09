
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportProjectsCSV } from "@/lib/api";
import { useNavigate } from "react-router-dom";

const DashboardHeader = () => {
  const navigate = useNavigate();

  return (
    <header className="w-full flex items-center justify-between shadow-sm bg-background px-8 py-4 mb-4 sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <CalendarCheck size={32} className="text-primary" />
        <span className="font-bold text-2xl tracking-tight text-primary leading-none select-none">Contractor Workflow</span>
        <span className="ml-4 hidden md:inline-flex text-muted-foreground">AI Analytics Dashboard</span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => navigate("/")}>Dashboard</Button>
        <Button variant="outline" onClick={() => navigate("/projects")}>Projects</Button>
        <Button variant="outline" onClick={() => navigate("/crew")}>Crew</Button>
        <Button variant="outline" onClick={exportProjectsCSV}>Export Report</Button>
        <Button
          variant="default"
          onClick={() => navigate("/projects?add=1")}
        >
          New Project
        </Button>
        <img
          src="https://ui-avatars.com/api/?name=Jane+Doe"
          alt="User"
          className="w-9 h-9 rounded-full ring-2 ring-primary/30 shadow hover:scale-105 transition-transform"
        />
      </div>
    </header>
  );
};

export default DashboardHeader;
