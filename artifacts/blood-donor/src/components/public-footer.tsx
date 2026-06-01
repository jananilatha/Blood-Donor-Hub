import { Link } from "wouter";
import { Droplet } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-card border-t py-12 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-primary">
            <Droplet className="w-6 h-6 fill-current" />
            <span className="font-bold text-xl">BloodCenter</span>
          </div>
          <p className="text-muted-foreground text-sm text-center md:text-left">
            Save Lives. Connect blood donors with those in need.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="/become-donor"><span className="cursor-pointer hover:text-primary">Donate</span></Link>
            <Link href="/request"><span className="cursor-pointer hover:text-primary">Request</span></Link>
            <Link href="/blood-availability"><span className="cursor-pointer hover:text-primary">Search</span></Link>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} BloodCenter | Save Lives
        </div>
      </div>
    </footer>
  );
}
