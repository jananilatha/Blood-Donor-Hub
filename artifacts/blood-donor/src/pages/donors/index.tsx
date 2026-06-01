import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useListDonors, useExportDonors } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, Download, ChevronLeft, ChevronRight, Droplet, User, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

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

export default function Donors() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [bloodGroup, setBloodGroup] = useState<string>("all");
  const [available, setAvailable] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState("createdAt");
  
  const { data, isLoading } = useListDonors({
    page,
    limit: 12,
    search: search || undefined,
    bloodGroup: bloodGroup !== "all" ? bloodGroup : undefined,
    available: available,
    sortBy,
    sortOrder: "desc"
  });

  const exportQuery = useExportDonors(
    { bloodGroup: bloodGroup !== "all" ? bloodGroup : undefined, available },
    { query: { enabled: false } }
  );

  const handleExport = async () => {
    try {
      const { data: csvContent } = await exportQuery.refetch();
      if (!csvContent) return;
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donors-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({ title: "Export successful", description: "CSV file has been downloaded." });
    } catch (error) {
      toast({ title: "Export failed", description: "Could not generate CSV file.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Donors</h1>
          <p className="text-muted-foreground mt-1">Manage the blood donor directory.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport} data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={() => setLocation("/donors/new")} data-testid="button-add-donor">
            <Plus className="w-4 h-4 mr-2" />
            Add Donor
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg shadow-sm">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, city, or phone..."
              className="pl-9 bg-background"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              data-testid="input-search"
            />
          </div>
          
          <Select value={bloodGroup} onValueChange={(v) => { setBloodGroup(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-[160px] bg-background" data-testid="select-blood-group">
              <SelectValue placeholder="Blood Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Groups</SelectItem>
              {Object.keys(bloodGroupColors).map(bg => (
                <SelectItem key={bg} value={bg}>{bg}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-[160px] bg-background" data-testid="select-sort">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Newest First</SelectItem>
              <SelectItem value="fullName">Name</SelectItem>
              <SelectItem value="city">City</SelectItem>
              <SelectItem value="bloodGroup">Blood Group</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center space-x-2 shrink-0">
            <Switch 
              id="available-mode" 
              checked={available} 
              onCheckedChange={(c) => { setAvailable(c); setPage(1); }} 
              data-testid="switch-available"
            />
            <Label htmlFor="available-mode">Available Only</Label>
          </div>
        </div>

        <div className="relative w-full overflow-auto min-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Donor</TableHead>
                <TableHead>Blood Group</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-12 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-6 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data?.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    No donors found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                data?.data.map((donor) => (
                  <TableRow 
                    key={donor.id} 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => setLocation(`/donors/${donor.id}`)}
                    data-testid={`row-donor-${donor.id}`}
                  >
                    <TableCell>
                      <div className="font-medium">{donor.fullName}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <User className="w-3 h-3" /> {donor.age} yrs • {donor.gender}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${bloodGroupColors[donor.bloodGroup]} text-white border-transparent`} variant="outline">
                        <Droplet className="w-3 h-3 mr-1" />
                        {donor.bloodGroup}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                        {donor.city}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{donor.phone}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      {donor.available ? (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">Available</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-muted text-muted-foreground">Unavailable</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {(page - 1) * 12 + 1} to Math.min(page * 12, data.total) of {data.total}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                disabled={page >= data.totalPages}
                data-testid="button-next-page"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
