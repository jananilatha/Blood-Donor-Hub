import { useState } from "react";
import { Link } from "wouter";
import { useSearchPublicDonors } from "@workspace/api-client-react";
import { Droplet, MapPin, Search, User, Calendar, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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

export default function PublicSearch() {
  const [bloodGroup, setBloodGroup] = useState<string>("all");
  const [city, setCity] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [activeFilters, setActiveFilters] = useState({
    bloodGroup: "all",
    city: "",
    search: ""
  });

  const { data, isLoading } = useSearchPublicDonors({
    bloodGroup: activeFilters.bloodGroup !== "all" ? activeFilters.bloodGroup : undefined,
    city: activeFilters.city || undefined,
    search: activeFilters.search || undefined,
    page,
    limit: 12
  });

  const handleSearch = () => {
    setActiveFilters({ bloodGroup, city, search });
    setPage(1);
  };

  const getPrivacyName = (fullName: string) => {
    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-primary">
            <Droplet className="w-6 h-6 fill-current" />
            <span className="font-bold text-xl">BloodCenter</span>
          </div>
          <Link href="/login">
            <Button variant="ghost" size="sm">Admin Login</Button>
          </Link>
        </div>
      </header>

      <div className="bg-rose-50 border-b border-rose-100 text-rose-800 p-3 text-center text-sm font-medium">
        Find a Blood Donor — All donors shown are currently available. Contact your hospital to coordinate donation.
      </div>

      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        <div className="max-w-3xl mx-auto bg-card rounded-xl shadow-sm border p-6 -mt-2">
          <h1 className="text-2xl font-bold mb-6 text-center">Search Available Donors</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <Select value={bloodGroup} onValueChange={setBloodGroup}>
              <SelectTrigger data-testid="search-blood-group">
                <SelectValue placeholder="Blood Group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Blood Group</SelectItem>
                {Object.keys(bloodGroupColors).map(bg => (
                  <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="City" 
                className="pl-9" 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                data-testid="search-city"
              />
            </div>

            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Name (Optional)" 
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="search-name"
              />
            </div>
          </div>
          <Button 
            className="w-full" 
            size="lg" 
            onClick={handleSearch}
            data-testid="button-search"
          >
            <Search className="w-4 h-4 mr-2" />
            Search Donors
          </Button>
        </div>

        <div>
          {isLoading ? (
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
            <div className="text-center py-16 bg-card rounded-xl border border-dashed">
              <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No available donors found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search criteria or submit a blood request instead.
              </p>
              <Link href="/request">
                <Button>Submit Blood Request</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data?.data.map((donor) => (
                  <Card key={donor.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-6 flex flex-col h-full">
                      <div className="flex justify-between items-start mb-4">
                        <div className="font-semibold text-lg">{getPrivacyName(donor.fullName)}</div>
                        <Badge className={`${bloodGroupColors[donor.bloodGroup]} text-white border-transparent shadow-sm`} variant="outline">
                          <Droplet className="w-3 h-3 mr-1" />
                          {donor.bloodGroup}
                        </Badge>
                      </div>
                      
                      <div className="space-y-3 flex-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 shrink-0 text-foreground/50" />
                          <span className="truncate">{donor.city}</span>
                        </div>
                        {donor.lastDonationDate && (
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 shrink-0 text-foreground/50" />
                            <span>Last donated: {format(new Date(donor.lastDonationDate), "MMM d, yyyy")}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-auto pt-4">
                          <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
                          <span className="text-emerald-600 font-medium">Available to donate</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {data && data.totalPages > 1 && (
                <div className="flex justify-center gap-2 py-4">
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                    disabled={page >= data.totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-16 text-center">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-2">Need blood urgently?</h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Submit a blood request and our team will notify matching available donors in your area immediately.
              </p>
              <Link href="/request">
                <Button size="lg" data-testid="link-submit-request">
                  Submit Blood Request
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}