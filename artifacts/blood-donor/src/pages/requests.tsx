import { useState } from "react";
import { 
  useListBloodRequests, 
  getListBloodRequestsQueryKey,
  useUpdateBloodRequest,
  useDeleteBloodRequest
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  Activity, 
  AlertCircle, 
  Trash2, 
  Phone, 
  Mail, 
  MapPin, 
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  MoreVertical
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const bloodGroupColors: Record<string, string> = {
  'A+': 'bg-red-500',
  'A-': 'bg-rose-500',
  'B+': 'bg-blue-500',
  'B-': 'bg-indigo-500',
  'AB+': 'bg-purple-500',
  'AB-': 'bg-violet-500',
  'O+': 'bg-orange-500',
  'O-': 'bg-amber-500',
};

type ListBloodRequestsStatus = "pending" | "fulfilled" | "cancelled";

export default function BloodRequests() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("all");
  const [bloodGroup, setBloodGroup] = useState<string>("all");
  const [urgency, setUrgency] = useState<string>("all");
  
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const queryParams = {
    page,
    limit: 12,
    status: status !== "all" ? status as ListBloodRequestsStatus : undefined,
    bloodGroup: bloodGroup !== "all" ? bloodGroup : undefined,
    urgency: urgency !== "all" ? urgency : undefined
  };

  const { data, isLoading } = useListBloodRequests(queryParams);
  const updateMutation = useUpdateBloodRequest();
  const deleteMutation = useDeleteBloodRequest();

  // For summary counts
  const { data: allData } = useListBloodRequests({ limit: 1000 }, { query: { enabled: true }});
  const counts = {
    pending: allData?.data.filter(r => r.status === 'pending').length || 0,
    fulfilled: allData?.data.filter(r => r.status === 'fulfilled').length || 0,
    cancelled: allData?.data.filter(r => r.status === 'cancelled').length || 0,
  };

  const handleStatusUpdate = (id: number, newStatus: ListBloodRequestsStatus) => {
    updateMutation.mutate(
      { id, data: { status: newStatus } },
      {
        onSuccess: () => {
          toast({ title: "Status updated", description: `Request marked as ${newStatus}.` });
          queryClient.invalidateQueries({ queryKey: getListBloodRequestsQueryKey(queryParams) });
          queryClient.invalidateQueries({ queryKey: getListBloodRequestsQueryKey({ limit: 1000 }) });
        },
        onError: () => {
          toast({ title: "Update failed", description: "Could not update status.", variant: "destructive" });
        }
      }
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          toast({ title: "Request deleted" });
          setDeleteId(null);
          queryClient.invalidateQueries({ queryKey: getListBloodRequestsQueryKey(queryParams) });
          queryClient.invalidateQueries({ queryKey: getListBloodRequestsQueryKey({ limit: 1000 }) });
        },
        onError: () => {
          toast({ title: "Delete failed", variant: "destructive" });
          setDeleteId(null);
        }
      }
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blood Requests</h1>
          <p className="text-muted-foreground mt-1">Manage incoming requests for blood.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            {counts.pending} Pending
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            {counts.fulfilled} Fulfilled
          </Badge>
          <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
            {counts.cancelled} Cancelled
          </Badge>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg shadow-sm p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <Tabs value={status} onValueChange={(v) => { setStatus(v); setPage(1); }} className="w-full sm:w-auto">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="fulfilled">Fulfilled</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex gap-4 w-full sm:w-auto">
            <Select value={bloodGroup} onValueChange={(v) => { setBloodGroup(v); setPage(1); }}>
              <SelectTrigger className="w-[140px]" data-testid="filter-blood-group">
                <SelectValue placeholder="Blood Group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                {Object.keys(bloodGroupColors).map(bg => (
                  <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={urgency} onValueChange={(v) => { setUrgency(v); setPage(1); }}>
              <SelectTrigger className="w-[140px]" data-testid="filter-urgency">
                <SelectValue placeholder="Urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Urgencies</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Skeleton className="h-6 w-32 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-8 w-12 rounded-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No requests found</h3>
          <p className="text-muted-foreground">
            No blood requests match your current filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.data.map((req) => (
              <Card key={req.id} className="flex flex-col border-border/60 hover:shadow-md transition-shadow">
                <div className="p-5 flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{req.patientName}</h3>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(req.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                    </div>
                    <Badge className={`${bloodGroupColors[req.bloodGroup]} text-white border-transparent`}>
                      {req.bloodGroup}
                    </Badge>
                  </div>

                  <div className="flex gap-2">
                    {req.urgency === 'critical' && (
                      <Badge variant="destructive" className="animate-pulse shadow-sm">Critical</Badge>
                    )}
                    {req.urgency === 'urgent' && (
                      <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Urgent</Badge>
                    )}
                    {req.urgency === 'normal' && (
                      <Badge variant="secondary">Normal</Badge>
                    )}

                    {req.status === 'pending' && (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 flex items-center gap-1">
                        <Activity className="w-3 h-3" /> Pending
                      </Badge>
                    )}
                    {req.status === 'fulfilled' && (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Fulfilled
                      </Badge>
                    )}
                    {req.status === 'cancelled' && (
                      <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Cancelled
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span className="truncate">{req.city}</span>
                    </div>
                    {req.hospital && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Building2 className="w-4 h-4 shrink-0" />
                        <span className="truncate">{req.hospital}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-foreground font-medium">
                      <Phone className="w-4 h-4 shrink-0" />
                      {req.phone}
                    </div>
                    {req.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4 shrink-0" />
                        <span className="truncate">{req.email}</span>
                      </div>
                    )}
                  </div>

                  {req.message && (
                    <div className="text-sm bg-muted/50 p-3 rounded-md italic">
                      "{req.message}"
                    </div>
                  )}
                </div>

                <CardFooter className="p-3 bg-muted/20 border-t flex justify-end gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="ml-auto" data-testid={`button-update-status-${req.id}`}>
                        Update Status
                        <MoreVertical className="w-4 h-4 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Set Status</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => handleStatusUpdate(req.id, 'pending')}
                        disabled={req.status === 'pending' || updateMutation.isPending}
                      >
                        <Activity className="w-4 h-4 mr-2 text-yellow-500" /> Pending
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleStatusUpdate(req.id, 'fulfilled')}
                        disabled={req.status === 'fulfilled' || updateMutation.isPending}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> Fulfilled
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleStatusUpdate(req.id, 'cancelled')}
                        disabled={req.status === 'cancelled' || updateMutation.isPending}
                      >
                        <XCircle className="w-4 h-4 mr-2 text-gray-500" /> Cancelled
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive focus:bg-destructive/10"
                        onClick={() => setDeleteId(req.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete Request
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardFooter>
              </Card>
            ))}
          </div>

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between bg-card p-4 border rounded-lg">
              <div className="text-sm text-muted-foreground">
                Showing page {page} of {data.totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                  disabled={page >= data.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this blood request. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}