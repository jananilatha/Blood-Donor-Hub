import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useGetDonor, useUpdateDonor, getListDonorsQueryKey, getGetDonorQueryKey, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { DonorForm, DonorFormValues } from "@/components/donor-form";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditDonor() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const donorId = parseInt(id || "0", 10);
  
  const { data: donor, isLoading, error } = useGetDonor(donorId, {
    query: { enabled: !!donorId }
  });
  
  const updateMutation = useUpdateDonor();

  const onSubmit = (data: DonorFormValues) => {
    const submissionData = {
      ...data,
      email: data.email || "",
      lastDonationDate: data.lastDonationDate || null
    };

    updateMutation.mutate({ id: donorId, data: submissionData as any }, {
      onSuccess: () => {
        toast({ title: "Donor updated", description: "Successfully updated donor record." });
        queryClient.invalidateQueries({ queryKey: getListDonorsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDonorQueryKey(donorId) });
        queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
        setLocation(`/donors/${donorId}`);
      },
      onError: (err) => {
        toast({ 
          title: "Error updating donor", 
          description: err?.data?.error || "Please check your inputs and try again.", 
          variant: "destructive" 
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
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

  // Pre-process date for input type="date"
  const initialValues = {
    ...donor,
    lastDonationDate: donor.lastDonationDate ? new Date(donor.lastDonationDate).toISOString().split('T')[0] : null
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation(`/donors/${donorId}`)} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Donor</h1>
          <p className="text-muted-foreground mt-1">Update details for {donor.fullName}.</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="pt-6">
          <DonorForm 
            initialValues={initialValues}
            onSubmit={onSubmit} 
            isSubmitting={updateMutation.isPending} 
            submitLabel={updateMutation.isPending ? "Saving..." : "Save Changes"} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
