import { useLocation, Link } from "wouter";
import { useListBloodRequests, useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Activity, Users, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [, setLocation] = useLocation();

  const { data: requestsData, isLoading: reqLoading } = useListBloodRequests({ status: "pending" });
  const { data: statsData, isLoading: statsLoading } = useGetDashboardStats();

  const pendingRequestsCount = requestsData?.total || 0;
  const totalDonorsCount = statsData?.totalDonors || 0;
  
  const hasCritical = requestsData?.data?.some(req => req.urgency === 'critical');

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">Command Center</h1>
        <p className="text-lg text-muted-foreground">
          What would you like to do today?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card 
          className="relative overflow-hidden cursor-pointer group hover:shadow-lg transition-all border-border/50 hover:border-red-500/50"
          onClick={() => setLocation('/requests')}
          data-testid="card-view-requests"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity className="w-32 h-32 text-red-500" />
          </div>
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl flex items-center gap-3">
              View Blood Requests
              {hasCritical && (
                <Badge variant="destructive" className="animate-pulse">Critical Pending</Badge>
              )}
            </CardTitle>
            <CardDescription className="text-base">
              Manage incoming blood requirements from patients and hospitals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mt-4">
              <div>
                {reqLoading ? (
                  <Skeleton className="h-10 w-16 mb-1" />
                ) : (
                  <div className="text-4xl font-bold text-red-600">{pendingRequestsCount}</div>
                )}
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Pending Requests</div>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 group-hover:bg-red-500 group-hover:text-white transition-colors">
                <ArrowRight className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="relative overflow-hidden cursor-pointer group hover:shadow-lg transition-all border-border/50 hover:border-primary/50"
          onClick={() => setLocation('/donors')}
          data-testid="card-manage-donors"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users className="w-32 h-32 text-primary" />
          </div>
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl">Manage Donors</CardTitle>
            <CardDescription className="text-base">
              View directory, add new donors, and update availability status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mt-4">
              <div>
                {statsLoading ? (
                  <Skeleton className="h-10 w-16 mb-1" />
                ) : (
                  <div className="text-4xl font-bold text-primary">{totalDonorsCount}</div>
                )}
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Donors</div>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <ArrowRight className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="pt-8 border-t flex justify-center">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors" data-testid="link-full-dashboard">
          <Activity className="w-4 h-4" />
          View Full Statistics Dashboard
        </Link>
      </div>
    </div>
  );
}