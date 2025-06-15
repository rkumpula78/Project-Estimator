import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import DashboardHeader from "@/components/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { projectsAPI } from "@/lib/api";
import { Plus, DollarSign, Calendar, User, MapPin, Loader2, FolderOpen } from "lucide-react";
import AddProjectModal from "@/components/forms/AddProjectModal";

interface Project {
  id: number;
  name: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  project_type: string;
  status: string;
  estimated_total: number;
  actual_total?: number;
  estimated_timeline: number;
  actual_timeline?: number;
  square_footage?: number;
  created_date: string;
  start_date?: string;
  completion_date?: string;
}

const Projects = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation(); // for query param
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Show modal if ?add=1 is in the URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("add") === "1") {
      setIsModalOpen(true);
    }
  }, [location.search]);

  // When modal closes, remove ?add from URL for cleanliness
  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Remove query param
    const params = new URLSearchParams(location.search);
    if (params.has("add")) {
      params.delete("add");
      navigate({
        pathname: location.pathname,
        search: params.toString(),
      }, { replace: true });
    }
  };

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const data = await projectsAPI.getAll();
      setProjects(data);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast({
        title: "Error",
        description: "Failed to load projects. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      estimated: "bg-gray-100 text-gray-800",
      approved: "bg-blue-100 text-blue-800",
      in_progress: "bg-yellow-100 text-yellow-800",
      completed: "bg-green-100 text-green-800",
    };

    const statusLabels: Record<string, string> = {
      estimated: "Estimated",
      approved: "Approved",
      in_progress: "In Progress",
      completed: "Completed",
    };

    return (
      <Badge className={statusColors[status] || statusColors.estimated}>
        {statusLabels[status] || status}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8">
        <div className="max-w-7xl mx-auto py-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Projects</h2>
              <p className="text-muted-foreground mt-2">
                Manage and track all your remodeling projects
              </p>
            </div>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add New Project
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : projects.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">
                  No projects yet. Create your first project to get started!
                </p>
                <Button onClick={() => setIsModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Project
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card 
                  key={project.id} 
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-medium">
                        {project.name}
                      </CardTitle>
                      {getStatusBadge(project.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {project.client_name && (
                        <div className="flex items-center text-sm">
                          <User className="w-4 h-4 mr-2 text-muted-foreground" />
                          <span>{project.client_name}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-sm">
                        <DollarSign className="w-4 h-4 mr-2 text-muted-foreground" />
                        <span className="font-semibold">
                          ${project.estimated_total?.toLocaleString() || "0"}
                        </span>
                        {project.actual_total && (
                          <span className="text-muted-foreground ml-2">
                            (Actual: ${project.actual_total.toLocaleString()})
                          </span>
                        )}
                      </div>

                      {project.estimated_timeline && (
                        <div className="flex items-center text-sm">
                          <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                          <span>{project.estimated_timeline} weeks</span>
                        </div>
                      )}

                      {project.square_footage && (
                        <div className="flex items-center text-sm">
                          <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                          <span>{project.square_footage.toLocaleString()} sq ft</span>
                        </div>
                      )}

                      <div className="pt-2 mt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          Created {formatDate(project.created_date)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <AddProjectModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={() => {
          fetchProjects();
          toast({
            title: "Success!",
            description: "Project created successfully.",
          });
        }}
      />
    </div>
  );
};

export default Projects;
