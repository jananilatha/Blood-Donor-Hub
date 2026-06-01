import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useGetDonor, useDeleteDonor, getListDonorsQueryKey, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Droplet, User, MapPin, Phone, Mail, Calendar, Edit, Trash2, ArrowLeft, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";

const bloodGroupColors: Record<string, string> = {
  'A+': 'bg-red-500 hover:bg-red-600',
  'A-': 'bg-rose-500 hover:bg-rose-600',
  'B+': 'bg-blue-500 hover:bg-blue-600',
  'B-': 'bg-indigo-500 hover:bg-indigo-600',
  'AB+': 'bg-purple-500 hover:bg-purple-600',
  'AB-': 'bg-violet-500 hover:bg-violet-600',
  'O+': 'bg-orange-500 hover:bg-orange-600',
  'O-': 'bg-amber-500 hover:bg-amber-600',
};

export default function DonorDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const donorId = parseInt(id || "0", 10);
  
  const { data: donor, isLoading, error } = useGetDonor(donorId, {
    query: { enabled: !!donorId }
  });
  
  const deleteMutation = useDeleteDonor();

  const handleDelete = () => {
    deleteMutation.mutate({ id: donorId }, {
      onSuccess: () => {
        toast({ title: "Donor deleted", description: "The donor record has been removed." });
        queryClient.invalidateQueries({ queryKey: getListDonorsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
        setLocation("/donors");
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to delete donor.", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-24" />
        <Card>
          <CardHeader><Skeleton className="h-8 w-64" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-6 w-2/3" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !donor) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold">Donor not found</h2>
        <Button variant="link" onClick={() => setLocation("/donors")} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to donors
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => setLocation("/donors")} className="-ml-4 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Donors
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setLocation(`/donors/${donorId}/edit`)} data-testid="button-edit">
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" data-testid="button-delete">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete {donor.fullName}'s
                  donor record from the system.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid="button-confirm-delete">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 overflow-hidden border-border shadow-sm">
          <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5 border-b border-border" />
          <CardContent className="pt-0 relative px-6 sm:px-8 pb-8">
            <div className="absolute -top-12 left-6 sm:left-8 bg-card border-[4px] border-card rounded-full shadow-sm">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-inner ${bloodGroupColors[donor.bloodGroup] || 'bg-primary'}`}>
                {donor.bloodGroup}
              </div>
            </div>
            
            <div className="flex justify-end pt-4 mb-4">
              {donor.available ? (
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 px-3 py-1 text-sm font-medium">Available to Donate</Badge>
              ) : (
                <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">Currently Unavailable</Badge>
              )}
            </div>
            
            <div className="mt-8 space-y-6">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">{donor.fullName}</h1>
                <p className="text-muted-foreground flex items-center gap-2 mt-2">
                  <User className="w-4 h-4" />
                  {donor.gender.charAt(0).toUpperCase() + donor.gender.slice(1)}, {donor.age} years old
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8 pt-6 border-t border-border">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Phone className="w-4 h-4" /> Phone Number
                  </p>
                  <p className="font-medium">{donor.phone}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Email Address
                  </p>
                  <p className="font-medium">{donor.email || "Not provided"}</p>
                </div>
                
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Location
                  </p>
                  <p className="font-medium">{donor.address}</p>
                  <p className="text-muted-foreground">{donor.city}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-sm border-border">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Droplet className="w-4 h-4 text-primary" />
                Donation History
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Last Donation Date
                </p>
                {donor.lastDonationDate ? (
                  <p className="font-medium">{format(new Date(donor.lastDonationDate), "MMMM d, yyyy")}</p>
                ) : (
                  <p className="text-muted-foreground italic text-sm">No prior donations recorded</p>
                )}
              </div>
              
              <div className="pt-4 border-t border-border/50">
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  Registered On
                </p>
                <p className="font-medium text-sm">{format(new Date(donor.createdAt), "MMMM d, yyyy")}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
