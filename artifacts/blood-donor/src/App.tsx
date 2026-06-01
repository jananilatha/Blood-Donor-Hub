import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ProtectedRoute } from "@/components/layout/protected-route";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Donors from "@/pages/donors/index";
import NewDonor from "@/pages/donors/new";
import DonorDetail from "@/pages/donors/id";
import EditDonor from "@/pages/donors/edit";
import Landing from "@/pages/landing";
import BecomeDonor from "@/pages/become-donor";
import BloodAvailability from "@/pages/blood-availability";
import BloodRequestForm from "@/pages/request";
import BloodRequests from "@/pages/requests";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/become-donor" component={BecomeDonor} />
      <Route path="/blood-availability" component={BloodAvailability} />
      <Route path="/request" component={BloodRequestForm} />
      <Route path="/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      </Route>
      <Route path="/requests">
        <ProtectedRoute><BloodRequests /></ProtectedRoute>
      </Route>
      <Route path="/donors">
        <ProtectedRoute><Donors /></ProtectedRoute>
      </Route>
      <Route path="/donors/new">
        <ProtectedRoute><NewDonor /></ProtectedRoute>
      </Route>
      <Route path="/donors/:id">
        <ProtectedRoute><DonorDetail /></ProtectedRoute>
      </Route>
      <Route path="/donors/:id/edit">
        <ProtectedRoute><EditDonor /></ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
