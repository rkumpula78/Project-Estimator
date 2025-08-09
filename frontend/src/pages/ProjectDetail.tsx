import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardHeader from "@/components/DashboardHeader";
import { PhotoGallery } from "@/components/PhotoGallery";
import { DocumentList } from "@/components/DocumentList";
import { TaskList } from "@/components/TaskList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { projectsAPI } from "@/lib/api";
import { 
  ArrowLeft, Edit, Save, X, Plus, Trash2, DollarSign, 
  Calendar, User, Mail, Phone, MapPin, FileText, Loader2 
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface LineItem {
  id?: number;
  category: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price?: number;
}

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
  notes?: string;
  line_items: LineItem[];
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Edit form state
  const [editData, setEditData] = useState<Partial<Project>>({});
  const [editLineItems, setEditLineItems] = useState<LineItem[]>([]);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      const data = await projectsAPI.getById(parseInt(id));
      setProject(data);
      setEditData(data);
      setEditLineItems(data.line_items || []);
    } catch (error) {
      console.error("Error fetching project:", error);
      toast({
        title: "Error",
        description: "Failed to load project details.",
        variant: "destructive",
      });
      navigate("/projects");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!project) return;
    
    setIsSaving(true);
    try {
      const updateData = {
        ...editData,
        line_items: editLineItems,
      };
      
      await projectsAPI.update(project.id, updateData);
      
      toast({
        title: "Success",
        description: "Project updated successfully.",
      });
      
      setIsEditing(false);
      fetchProject(); // Refresh data
    } catch (error) {
      console.error("Error updating project:", error);
      toast({
        title: "Error",
        description: "Failed to update project.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(project || {});
    setEditLineItems(project?.line_items || []);
  };

  const handleDelete = async () => {
    if (!project) return;
    const confirmed = window.confirm('Delete this project?');
    if (!confirmed) return;
    try {
      await projectsAPI.delete(project.id);
      toast({ title: 'Project deleted' });
      navigate('/projects');
    } catch (error) {
      console.error('Error deleting project:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete project.',
        variant: 'destructive',
      });
    }
  };

  const handleAddLineItem = () => {
    setEditLineItems([
      ...editLineItems,
      { category: "materials", description: "", quantity: 1, unit_price: 0 }
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    setEditLineItems(editLineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index: number, field: keyof LineItem, value: string | number) => {
    const updatedItems = [...editLineItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setEditLineItems(updatedItems);
  };

  const calculateTotal = () => {
    return editLineItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
  };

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

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Project not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8">
        <div className="max-w-6xl mx-auto py-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/projects")}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">
                  {isEditing ? (
                    <Input
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="text-3xl font-bold"
                    />
                  ) : (
                    project.name
                  )}
                </h1>
                <p className="text-muted-foreground mt-1">
                  Created {formatDate(project.created_date)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Project
                </Button>
              )}
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Project
              </Button>
            </div>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="line-items">Line Items</TabsTrigger>
              <TabsTrigger value="photos">Photos</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Status and Type */}
              <Card>
                <CardHeader>
                  <CardTitle>Project Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    {isEditing ? (
                      <Select
                        value={editData.status}
                        onValueChange={(value) => setEditData({ ...editData, status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="estimated">Estimated</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      getStatusBadge(project.status)
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Project Type</Label>
                    <p className="font-medium">
                      {project.project_type.replace("_", " ").charAt(0).toUpperCase() + 
                       project.project_type.replace("_", " ").slice(1)}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Client Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Client Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Name
                      </Label>
                      {isEditing ? (
                        <Input
                          value={editData.client_name || ""}
                          onChange={(e) => setEditData({ ...editData, client_name: e.target.value })}
                        />
                      ) : (
                        <p>{project.client_name || "Not provided"}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email
                      </Label>
                      {isEditing ? (
                        <Input
                          type="email"
                          value={editData.client_email || ""}
                          onChange={(e) => setEditData({ ...editData, client_email: e.target.value })}
                        />
                      ) : (
                        <p>{project.client_email || "Not provided"}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone
                      </Label>
                      {isEditing ? (
                        <Input
                          type="tel"
                          value={editData.client_phone || ""}
                          onChange={(e) => setEditData({ ...editData, client_phone: e.target.value })}
                        />
                      ) : (
                        <p>{project.client_phone || "Not provided"}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Project Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Project Metrics</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Estimated Total
                    </Label>
                    <p className="text-xl font-semibold">
                      ${isEditing ? calculateTotal().toLocaleString() : project.estimated_total?.toLocaleString() || "0"}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Timeline
                    </Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editData.estimated_timeline || ""}
                        onChange={(e) => setEditData({ ...editData, estimated_timeline: parseInt(e.target.value) || 0 })}
                      />
                    ) : (
                      <p>{project.estimated_timeline} weeks</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Square Footage
                    </Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editData.square_footage || ""}
                        onChange={(e) => setEditData({ ...editData, square_footage: parseFloat(e.target.value) || 0 })}
                      />
                    ) : (
                      <p>{project.square_footage?.toLocaleString() || "Not set"} sq ft</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="line-items" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Line Items</CardTitle>
                  {isEditing && (
                    <Button variant="outline" size="sm" onClick={handleAddLineItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(isEditing ? editLineItems : project.line_items).map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-2">
                          <Label>Category</Label>
                          {isEditing ? (
                            <Select
                              value={item.category}
                              onValueChange={(value) => handleLineItemChange(index, "category", value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="materials">Materials</SelectItem>
                                <SelectItem value="labor">Labor</SelectItem>
                                <SelectItem value="equipment">Equipment</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <p className="capitalize">{item.category}</p>
                          )}
                        </div>
                        <div className="col-span-4">
                          <Label>Description</Label>
                          {isEditing ? (
                            <Input
                              value={item.description}
                              onChange={(e) => handleLineItemChange(index, "description", e.target.value)}
                              placeholder="Item description"
                            />
                          ) : (
                            <p>{item.description}</p>
                          )}
                        </div>
                        <div className="col-span-2">
                          <Label>Quantity</Label>
                          {isEditing ? (
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleLineItemChange(index, "quantity", parseFloat(e.target.value) || 0)}
                            />
                          ) : (
                            <p>{item.quantity}</p>
                          )}
                        </div>
                        <div className="col-span-2">
                          <Label>Unit Price</Label>
                          {isEditing ? (
                            <Input
                              type="number"
                              value={item.unit_price}
                              onChange={(e) => handleLineItemChange(index, "unit_price", parseFloat(e.target.value) || 0)}
                              placeholder="0.00"
                            />
                          ) : (
                            <p>${item.unit_price.toFixed(2)}</p>
                          )}
                        </div>
                        <div className="col-span-1 text-right font-semibold">
                          ${(item.quantity * item.unit_price).toFixed(2)}
                        </div>
                        <div className="col-span-1">
                          {isEditing && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveLineItem(index)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    <div className="border-t pt-4 text-right">
                      <p className="text-xl font-semibold">
                        Total: ${(isEditing ? calculateTotal() : project.estimated_total || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="photos">
              <PhotoGallery projectId={project.id} />
            </TabsContent>

            <TabsContent value="documents">
              <DocumentList projectId={project.id} />
            </TabsContent>

            <TabsContent value="tasks">
              <TaskList projectId={project.id} />
            </TabsContent>

            <TabsContent value="notes" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Project Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value={editData.notes || ""}
                      onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                      rows={6}
                      placeholder="Add project notes..."
                    />
                  ) : (
                    <p className="whitespace-pre-wrap">
                      {project.notes || "No notes added yet."}
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
} 