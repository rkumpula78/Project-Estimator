import { useState, useEffect } from "react";
import DashboardHeader from "@/components/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { workflowAPI } from "@/lib/api";
import { PlusCircle, Trash2, Edit } from "lucide-react";

// TODO: Define a proper CrewMember type based on the backend model
interface CrewMember {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  primary_trade: string;
}

export default function CrewPage() {
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchCrew();
  }, []);

  const fetchCrew = async () => {
    try {
      setIsLoading(true);
      const data = await workflowAPI.getCrewMembers();
      setCrew(data);
    } catch (error) {
      console.error("Error fetching crew:", error);
      toast({
        title: "Error",
        description: "Failed to load crew members.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCrew = () => {
    // TODO: Implement a modal form to add a new crew member
    alert("Add new crew member functionality to be implemented.");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8">
        <div className="max-w-6xl mx-auto py-10">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Crew Management</h1>
            <Button onClick={handleAddCrew}>
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Crew Member
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Active Crew Members</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Primary Trade</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">Loading...</TableCell>
                    </TableRow>
                  ) : crew.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        No crew members found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    crew.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>{member.first_name} {member.last_name}</TableCell>
                        <TableCell>{member.primary_trade}</TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>{member.phone}</TableCell>
                        <TableCell className="flex gap-2">
                          <Button variant="ghost" size="icon">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-500">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
