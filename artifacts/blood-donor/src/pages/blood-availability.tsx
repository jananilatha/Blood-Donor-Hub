import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useSearchPublicDonors } from "@workspace/api-client-react";
import { Droplet, MapPin, Search, User, Calendar, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";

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

export default function BloodAvailability() {
  const [bloodGroup, setBloodGroup] = useState<string>("all");
  const [city, setCity] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isInitialized, setIsInitialized] = useState(false);

  const [activeFilters, setActiveFilters] = useState({
    bloodGroup: "all",
    city: "",
    search: ""
  });

  // Read URL query params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const bg = params.get('bloodGroup');
    if (bg) {
      setBloodGroup(bg);
      setActiveFilters(prev => ({ ...prev, bloodGroup: bg }));
    }
    setIsInitialized(true);
  }, []);

  const { data, isLoading } = useSearchPublicDonors({
    bloodGroup: activeFilters.bloodGroup !== "all" ? activeFilters.bloodGroup : undefined,
    city: activeFilters.city || undefined,
    search: activeFilters.search || undefined,
    page,
    limit: 12
  }, { query: { enabled: isInitialized } });

  const handleSearch = () => {
    setActiveFilters({ bloodGroup, city, search });
    setPage(1);
    
    // Update URL without reloading
    const newUrl = new URL(window.location.href);
    if (bloodGroup !== "all") {
      newUrl.searchParams.set('bloodGroup', bloodGroup);
    } else {
      newUrl.searchParams.delete('bloodGroup');
    }
    window.history.replaceState({}, '', newUrl);
  };

  const getPrivacyName = (fullName: string) => {
    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <PublicNavbar />

      <div className="bg-rose-50 border-b border-rose-100 text-rose-800 p-3 text-center text-sm font-medium">
        Find a Blood Donor — All donors shown are currently available. Contact your hospital to coordinate donation.
      </div>

      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        <div className="max-w-4xl mx-auto bg-card rounded-2xl shadow-sm border p-6 -mt-2">
          <h1 className="text-2xl font-bold mb-6 text-center">Search Available Donors</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <Select value={bloodGroup} onValueChange={setBloodGroup}>
              <SelectTrigger data-testid="search-blood-group" className="h-12 bg-background">
                <SelectValue placeholder="Blood Group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Blood Group</SelectItem>
                {Object.keys(bloodGroupColors).map(bg => (
                  <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative md:col-span-2">
              <MapPin className="absolute left-3 top-4 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="City (e.g. New York)" 
                className="pl-9 h-12 bg-background" 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                data-testid="search-city"
              />
            </div>

            <Button 
              className="h-12 w-full text-base font-semibold" 
              onClick={handleSearch}
              data-testid="button-search"
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>

        <div>
          {isLoading || !isInitialized ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array(8).fill(0).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-32 mb-4" />
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-4 w-40" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : data?.data.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-2xl border border-dashed max-w-3xl mx-auto">
              <Activity className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-30" />
              <h3 className="text-2xl font-semibold mb-3">No available donors found</h3>
              <p className="text-muted-foreground mb-8 text-lg max-w-lg mx-auto">
                We couldn't find donors matching your criteria. Try adjusting your search or submit an urgent blood request.
              </p>
              <Link href="/request">
                <Button size="lg" className="h-12 px-8 text-base">Submit Blood Request</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Results ({data?.total || 0})</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data?.data.map((donor) => (
                  <Card key={donor.id} className="overflow-hidden hover:shadow-md transition-shadow border-muted">
                    <div className="p-6 flex flex-col h-full bg-card">
                      <div className="flex justify-between items-start mb-5">
                        <div className="font-bold text-lg text-foreground">{getPrivacyName(donor.fullName)}</div>
                        <Badge className={`${bloodGroupColors[donor.bloodGroup]} text-white border-transparent shadow-sm px-2.5 py-1 text-sm`} variant="outline">
                          <Droplet className="w-3.5 h-3.5 mr-1" />
                          {donor.bloodGroup}
                        </Badge>
                      </div>
                      
                      <div className="space-y-3.5 flex-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                            <MapPin className="w-4 h-4 text-foreground/70" />
                          </div>
                          <span className="truncate font-medium">{donor.city}</span>
                        </div>
                        {donor.lastDonationDate && (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                              <Calendar className="w-4 h-4 text-foreground/70" />
                            </div>
                            <span>Last: {format(new Date(donor.lastDonationDate), "MMM d, yyyy")}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-auto pt-5 border-t border-border/50">
                          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span className="text-emerald-700 font-semibold">Available Now</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {data && data.totalPages > 1 && (
                <div className="flex justify-center gap-3 py-8">
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="h-11 px-6"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                    disabled={page >= data.totalPages}
                    className="h-11 px-6"
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-20 text-center max-w-4xl mx-auto pb-12">
          <Card className="bg-rose-50 border-rose-200 shadow-sm">
            <CardContent className="p-10 md:p-12">
              <h2 className="text-3xl font-bold mb-4 text-rose-950">Need blood urgently?</h2>
              <p className="text-rose-800 mb-8 text-lg max-w-2xl mx-auto">
                Submit a blood request and our team will notify matching available donors in your area immediately. Time is of the essence.
              </p>
              <Link href="/request">
                <Button size="lg" className="h-14 px-8 text-lg bg-rose-600 hover:bg-rose-700 text-white" data-testid="link-submit-request">
                  Submit Urgent Request
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}
