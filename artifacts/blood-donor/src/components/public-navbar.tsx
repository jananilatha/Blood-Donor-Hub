import { Link, useLocation } from "wouter";
import { Droplet, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export function PublicNavbar() {
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/become-donor", label: "Become a Donor" },
    { href: "/request", label: "Request Blood" },
    { href: "/blood-availability", label: "Blood Availability" },
  ];

  return (
    <header className="bg-card border-b py-4 sticky top-0 z-50">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link href="/">
          <div className="flex items-center gap-2 text-primary cursor-pointer">
            <Droplet className="w-6 h-6 fill-current" />
            <span className="font-bold text-xl">BloodCenter</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <span 
                className={`text-sm font-medium cursor-pointer transition-colors hover:text-primary ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </span>
            </Link>
          ))}
          <div className="h-4 w-px bg-border mx-2"></div>
          <Link href="/login">
            <Button variant="ghost" size="sm" data-testid="nav-admin-login">Admin Login</Button>
          </Link>
        </nav>

        {/* Mobile Nav */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-6 pt-10">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span className="text-lg font-medium cursor-pointer">
                    {link.label}
                  </span>
                </Link>
              ))}
              <div className="h-px w-full bg-border my-2"></div>
              <Link href="/login">
                <span className="text-lg font-medium cursor-pointer text-muted-foreground">
                  Admin Login
                </span>
              </Link>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
