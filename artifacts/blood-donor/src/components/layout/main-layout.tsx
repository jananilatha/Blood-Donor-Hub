import { Link, useLocation } from "wouter";
import { useAdminLogout, useHealthCheck } from "@workspace/api-client-react";
import { Droplet, LayoutDashboard, Users, UserPlus, LogOut, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const logout = useAdminLogout();
  const { data: health } = useHealthCheck();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("blood_donor_token");
        setLocation("/login");
      }
    });
  };

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/requests", icon: Activity, label: "Blood Requests" },
    { href: "/donors", icon: Users, label: "Donors" },
    { href: "/donors/new", icon: UserPlus, label: "Add Donor" },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border gap-3 text-sidebar-primary">
          <Droplet className="w-6 h-6 fill-current" />
          <span className="font-bold text-lg tracking-tight">BloodCenter</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href) && item.href !== "/donors/new");
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'}`} data-testid={`nav-${item.label.toLowerCase()}`}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border space-y-4">
          <Link href="/">
            <Button variant="outline" className="w-full justify-start text-sidebar-foreground mb-4">
              <Droplet className="w-4 h-4 mr-2" />
              Public Site
            </Button>
          </Link>
          <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> API Status
            </span>
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${health?.status === 'ok' ? 'bg-emerald-500' : 'bg-destructive animate-pulse'}`} />
              {health?.status === 'ok' ? 'Online' : 'Offline'}
            </span>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground hover:text-destructive hover:bg-destructive/10" 
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 border-b border-border bg-card md:hidden shrink-0">
          <div className="flex items-center gap-2 text-primary">
            <Droplet className="w-5 h-5 fill-current" />
            <span className="font-bold">BloodCenter</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout-mobile">
            <LogOut className="w-5 h-5" />
          </Button>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
