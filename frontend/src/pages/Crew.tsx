import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DashboardHeader from "@/components/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { workflowAPI } from "@/lib/api";
import { PlusCircle, Trash2, Edit, Loader2 } from "lucide-react";

interface CrewMember {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  primary_trade: string;
}

export default function CrewPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<CrewMember | null>(null);

  const { data: crew = [], isLoading } = useQuery<CrewMember[]>({
    queryKey: ["crew"],
    queryFn: workflowAPI.getCrewMembers,
  });

  const crewMutation = useMutation({
    mutationFn: (memberData: Partial<CrewMember>) => {
      if (editingMember) {
        return workflowAPI.updateCrewMember(editingMember.id, memberData);
      }
      return workflowAPI.createCrewMember(memberData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crew"] });
      setIsModalOpen(false);
      setEditingMember(null);
      toast({ title: "Success", description: `Crew member ${editingMember ? 'updated' : 'added'}.` });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (memberId: number) => workflowAPI.deleteCrewMember(memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crew"] });
      toast({ title: "Success", description: "Crew member deactivated." });
    },
  });

  const handleOpenModal = (member: CrewMember | null = null) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());
    crewMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8">
        <div className="max-w-6xl mx-auto py-10">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Crew Management</h1>
            <Button onClick={() => handleOpenModal()}>
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Crew Member
            </Button>
          </div>

          <Card>
            <CardHeader><CardTitle>Active Crew Members</CardTitle></CardHeader>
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
                    <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
                  ) : crew.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>{member.first_name} {member.last_name}</TableCell>
                      <TableCell>{member.primary_trade}</TableCell>
                      <TableCell>{member.email}</TableCell>
                      <TableCell>{member.phone}</TableCell>
                      <TableCell className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenModal(member)}><Edit className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => deleteMutation.mutate(member.id)}><Trash2 className="w-4 h-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingMember ? "Edit Crew Member" : "Add New Crew Member"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name</Label>
                  <Input id="first_name" name="first_name" defaultValue={editingMember?.first_name} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input id="last_name" name="last_name" defaultValue={editingMember?.last_name} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={editingMember?.email} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" type="tel" defaultValue={editingMember?.phone} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="primary_trade">Primary Trade</Label>
                <Input id="primary_trade" name="primary_trade" defaultValue={editingMember?.primary_trade} />
              </div>
              <Button type="submit" disabled={crewMutation.isPending}>
                {crewMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
