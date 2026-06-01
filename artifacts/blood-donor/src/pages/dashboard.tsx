import { useMemo } from "react";
import { useLocation } from "wouter";
import { useGetDashboardStats, useGetRecentDonors } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Activity, UserCheck, UserMinus, BarChart3, AlertCircle, Clock, MapPin } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: stats, isLoading: statsLoading, error: statsError } = useGetDashboardStats();
  const { data: recentDonors, isLoading: recentLoading } = useGetRecentDonors({ limit: 5 });

  const bloodGroupColors: Record<string, string> = {
    'A+': '#e11d48',
    'A-': '#be123c',
    'B+': '#2563eb',
    'B-': '#1d4ed8',
    'AB+': '#9333ea',
    'AB-': '#7e22ce',
    'O+': '#f97316',
    'O-': '#ea580c',
  };

  if (statsLoading || recentLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of blood donor system metrics.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="h-[400px]">
            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              <Skeleton className="h-[250px] w-[90%]" />
            </CardContent>
          </Card>
          <Card className="h-[400px]">
            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              <Skeleton className="h-[250px] w-[90%]" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (statsError || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold">Failed to load dashboard data</h2>
        <p className="text-muted-foreground mt-2">Please try refreshing the page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground mt-1">Current status of blood bank inventory and registrations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Donors</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-total-donors">{stats.totalDonors}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Available to Donate</CardTitle>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600" data-testid="stat-available-donors">{stats.availableDonors}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round((stats.availableDonors / (stats.totalDonors || 1)) * 100)}% of total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unavailable</CardTitle>
            <UserMinus className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-muted-foreground" data-testid="stat-unavailable-donors">{stats.unavailableDonors}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Blood Groups</CardTitle>
            <Activity className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-blood-groups">{stats.bloodGroupStats.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Monthly Registrations
            </CardTitle>
            <CardDescription>New donor signups over time</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {stats.monthlyRegistrations && stats.monthlyRegistrations.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.monthlyRegistrations} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="var(--color-primary)" 
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              City Distribution
            </CardTitle>
            <CardDescription>Donors categorized by city</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {stats.cityCounts && stats.cityCounts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.cityCounts} layout="vertical" margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="city" axisLine={false} tickLine={false} width={80} />
                  <Tooltip 
                    cursor={{fill: '#f3f4f6'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" fill="var(--color-primary)" radius={[0, 4, 4, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Blood Group Distribution
            </CardTitle>
            <CardDescription>Current availability across all blood types</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {stats.bloodGroupStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.bloodGroupStats} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="bloodGroup" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: '#f3f4f6'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {stats.bloodGroupStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={bloodGroupColors[entry.bloodGroup] || '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Recently Registered
            </CardTitle>
            <CardDescription>Latest donors added to the system</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {recentDonors && recentDonors.length > 0 ? (
              <div className="space-y-4">
                {recentDonors.map(donor => (
                  <div 
                    key={donor.id} 
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => setLocation(`/donors/${donor.id}`)}
                  >
                    <div>
                      <p className="font-medium text-sm">{donor.fullName}</p>
                      <p className="text-xs text-muted-foreground">{donor.city} • {format(new Date(donor.createdAt), "MMM d, yyyy")}</p>
                    </div>
                    <Badge variant="outline" style={{ borderColor: bloodGroupColors[donor.bloodGroup], color: bloodGroupColors[donor.bloodGroup] }}>
                      {donor.bloodGroup}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No recent donors found
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
