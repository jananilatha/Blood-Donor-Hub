import { useEffect } from "react";
import { useLocation } from "wouter";
import { useGetAuthMe } from "@workspace/api-client-react";
import { Spinner } from "@/components/ui/spinner";
import { MainLayout } from "./main-layout";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading, error } = useGetAuthMe({
    query: {
      retry: false,
    }
  });

  useEffect(() => {
    if (!isLoading && (error || !user)) {
      setLocation("/login");
    }
  }, [isLoading, error, user, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Spinner size="lg" className="text-primary" />
      </div>
    );
  }

  if (error || !user) {
    return null;
  }

  return <MainLayout>{children}</MainLayout>;
}
