import { Link } from "wouter";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { Droplet, Heart, Search, Activity, Users, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Skeleton } from "@/components/ui/skeleton";

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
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

export default function Landing() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-rose-900 via-rose-800 to-red-900 text-white py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1615461066841-6116e61058f4?q=80&w=2000&auto=format&fit=crop')] opacity-10 mix-blend-overlay bg-cover bg-center" />
        <div className="container mx-auto px-4 relative z-10 text-center max-w-4xl">
          <div className="inline-flex items-center justify-center p-3 bg-white/10 rounded-full mb-8 backdrop-blur-sm">
            <Heart className="w-6 h-6 text-rose-200 fill-rose-200" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Save Lives.<br />Donate Blood.
          </h1>
          <p className="text-xl md:text-2xl text-rose-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect blood donors with those in need. Join thousands making a difference every day.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/become-donor">
              <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 bg-white text-rose-900 hover:bg-rose-100">
                Become a Donor
              </Button>
            </Link>
            <Link href="/request">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 border-rose-200 text-white hover:bg-white/10 hover:text-white">
                Request Blood
              </Button>
            </Link>
            <Link href="/blood-availability">
              <Button size="lg" variant="ghost" className="w-full sm:w-auto text-lg h-14 px-8 text-rose-100 hover:text-white hover:bg-white/10">
                Check Availability
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 bg-muted/30 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="border-none shadow-sm bg-card/50 backdrop-blur">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Donors</p>
                  {statsLoading ? <Skeleton className="h-8 w-20 mt-1" /> : (
                    <h3 className="text-3xl font-bold">{stats?.totalDonors?.toLocaleString() ?? '—'}</h3>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-card/50 backdrop-blur">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Available Donors</p>
                  {statsLoading ? <Skeleton className="h-8 w-20 mt-1" /> : (
                    <h3 className="text-3xl font-bold">{stats?.availableDonors?.toLocaleString() ?? '—'}</h3>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-card/50 backdrop-blur">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Blood Requests</p>
                  {statsLoading ? <Skeleton className="h-8 w-20 mt-1" /> : (
                    <h3 className="text-3xl font-bold">{stats?.totalRequests?.toLocaleString() ?? '—'}</h3>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A simple, fast, and secure way to connect donors with patients in need.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center transform rotate-3">
                <Users className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold">1. Register as Donor</h3>
              <p className="text-muted-foreground">Sign up with your blood type and location. It takes less than 2 minutes.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center transform -rotate-3">
                <Search className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold">2. Search for Blood</h3>
              <p className="text-muted-foreground">Patients and hospitals can search our network for available donors in their city.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center transform rotate-3">
                <Heart className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold">3. Save a Life</h3>
              <p className="text-muted-foreground">Connect directly and coordinate the donation. Every drop counts.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Blood Type Section */}
      <section className="py-20 bg-muted/50 border-y">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Find Donors by Blood Type</h2>
            <p className="text-lg text-muted-foreground">Select a blood group to see available donors.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {bloodGroups.map((bg) => (
              <Link key={bg} href={`/blood-availability?bloodGroup=${encodeURIComponent(bg)}`}>
                <Card className="hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1">
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full ${bloodGroupColors[bg]} text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <span className="text-2xl font-bold">{bg}</span>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">Click to find donors</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-rose-50 border-rose-100 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-200 rounded-full blur-[50px] -mr-16 -mt-16" />
              <CardContent className="p-10 relative z-10">
                <Heart className="w-12 h-12 text-rose-600 mb-6" />
                <h3 className="text-3xl font-bold mb-4 text-rose-950">I Want to Donate</h3>
                <p className="text-rose-800 mb-8 text-lg">Your blood could save up to three lives. Join our network of heroes today.</p>
                <Link href="/become-donor">
                  <Button size="lg" className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white h-12 px-8 text-lg">
                    Register Now
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-100 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full blur-[50px] -mr-16 -mt-16" />
              <CardContent className="p-10 relative z-10">
                <Activity className="w-12 h-12 text-blue-600 mb-6" />
                <h3 className="text-3xl font-bold mb-4 text-blue-950">I Need Blood</h3>
                <p className="text-blue-800 mb-8 text-lg">Submit an urgent request and we'll notify matching donors in your area immediately.</p>
                <Link href="/request">
                  <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white h-12 px-8 text-lg">
                    Submit Request
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
