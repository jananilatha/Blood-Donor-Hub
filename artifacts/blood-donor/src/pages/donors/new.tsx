import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateDonor, getListDonorsQueryKey, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { DonorForm, DonorFormValues } from "@/components/donor-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NewDonor() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateDonor();

  const onSubmit = (data: DonorFormValues) => {
    // Convert empty string email or lastDonationDate to null/undefined if necessary
    const submissionData = {
      ...data,
      email: data.email || "",
      lastDonationDate: data.lastDonationDate || null
    };

    createMutation.mutate({ data: submissionData as any }, {
      onSuccess: (res) => {
        toast({ title: "Donor created", description: "Successfully added new donor." });
        queryClient.invalidateQueries({ queryKey: getListDonorsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
        setLocation(`/donors/${res.id}`);
      },
      onError: (err) => {
        toast({ 
          title: "Error creating donor", 
          description: err?.data?.error || "Please check your inputs and try again.", 
          variant: "destructive" 
        });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/donors")} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Donor</h1>
          <p className="text-muted-foreground mt-1">Register a new blood donor into the system.</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="pt-6">
          <DonorForm 
            onSubmit={onSubmit} 
            isSubmitting={createMutation.isPending} 
            submitLabel={createMutation.isPending ? "Registering..." : "Register Donor"} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
