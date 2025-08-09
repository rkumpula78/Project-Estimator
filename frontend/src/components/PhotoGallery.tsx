import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workflowAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Upload, Trash2, Loader2 } from "lucide-react";

interface Photo {
  id: number;
  file_url: string;
  caption: string;
  original_filename: string;
}

interface PhotoGalleryProps {
  projectId: number;
}

export function PhotoGallery({ projectId }: PhotoGalleryProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: photos = [], isLoading } = useQuery<Photo[]>({
    queryKey: ["photos", projectId],
    queryFn: () => workflowAPI.getProjectPhotos(projectId),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => workflowAPI.uploadPhoto(projectId, file),
    onSuccess: () => {
      toast({ title: "Success", description: "Photo uploaded successfully." });
      queryClient.invalidateQueries({ queryKey: ["photos", projectId] });
      setSelectedFile(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to upload photo: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (photoId: number) => workflowAPI.deletePhoto(photoId),
    onSuccess: () => {
      toast({ title: "Success", description: "Photo deleted." });
      queryClient.invalidateQueries({ queryKey: ["photos", projectId] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete photo: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Photo Gallery</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex gap-2">
          <Input type="file" onChange={handleFileChange} />
          <Button onClick={handleUpload} disabled={!selectedFile || uploadMutation.isPending}>
            {uploadMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            Upload
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : photos.length === 0 ? (
          <p className="text-muted-foreground text-center">No photos uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group">
                <img
                  src={photo.file_url}
                  alt={photo.caption || photo.original_filename}
                  className="w-full h-40 object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={() => deleteMutation.mutate(photo.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
