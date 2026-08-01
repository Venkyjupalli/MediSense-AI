import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { PublicLayout } from "@/components/layout/public-layout";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import SymptomChecker from "@/pages/symptom-checker";
import Appointments from "@/pages/appointments";
import BookAppointment from "@/pages/book-appointment";
import Doctors from "@/pages/doctors";
import DoctorDetail from "@/pages/doctor-detail";
import History from "@/pages/history";
import HistoryDetail from "@/pages/history-detail";
import HealthTips from "@/pages/health-tips";
import Profile from "@/pages/profile";
import AIAssistant from "@/pages/ai-assistant";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: any }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <PublicLayout>
          <Home />
        </PublicLayout>
      </Route>
      <Route path="/login">
        <PublicLayout>
          <Login />
        </PublicLayout>
      </Route>
      <Route path="/register">
        <PublicLayout>
          <Register />
        </PublicLayout>
      </Route>

      <Route path="/dashboard">
        <AppLayout>
          <ProtectedRoute component={Dashboard} />
        </AppLayout>
      </Route>
      <Route path="/symptom-checker">
        <AppLayout>
          <ProtectedRoute component={SymptomChecker} />
        </AppLayout>
      </Route>
      <Route path="/appointments">
        <AppLayout>
          <ProtectedRoute component={Appointments} />
        </AppLayout>
      </Route>
      <Route path="/appointments/book">
        <AppLayout>
          <ProtectedRoute component={BookAppointment} />
        </AppLayout>
      </Route>
      <Route path="/doctors">
        <AppLayout>
          <ProtectedRoute component={Doctors} />
        </AppLayout>
      </Route>
      <Route path="/doctors/:id">
        <AppLayout>
          <ProtectedRoute component={DoctorDetail} />
        </AppLayout>
      </Route>
      <Route path="/history">
        <AppLayout>
          <ProtectedRoute component={History} />
        </AppLayout>
      </Route>
      <Route path="/history/:id">
        <AppLayout>
          <ProtectedRoute component={HistoryDetail} />
        </AppLayout>
      </Route>
      <Route path="/health-tips">
        <AppLayout>
          <ProtectedRoute component={HealthTips} />
        </AppLayout>
      </Route>
      <Route path="/profile">
        <AppLayout>
          <ProtectedRoute component={Profile} />
        </AppLayout>
      </Route>
      <Route path="/ai-assistant">
        <AppLayout>
          <ProtectedRoute component={AIAssistant} />
        </AppLayout>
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
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
