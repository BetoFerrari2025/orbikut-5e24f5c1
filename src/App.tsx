import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Landing from "./pages/Landing";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import Settings from "./pages/Settings";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import Discover from "./pages/Discover";
import Post from "./pages/Post";
import AdminUsers from "./pages/AdminUsers";
import ResetPassword from "./pages/ResetPassword";
import Install from "./pages/Install";
import Referrals from "./pages/Referrals";
import Subscribers from "./pages/Subscribers";
import Exclusive from "./pages/Exclusive";
import AuthCallback from "./pages/AuthCallback";
import Community from "./pages/Community";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/community/achadinhos-vip" element={<AppLayout><Community /></AppLayout>} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/"
        element={
          user ? (
            <AppLayout>
              <Index />
            </AppLayout>
          ) : (
            <Landing />
          )
        }
      />
      <Route path="/profile/:username" element={<AppLayout><Profile /></AppLayout>} />
      <Route path="/search" element={<AppLayout><Search /></AppLayout>} />
      <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />
      <Route path="/messages" element={<AppLayout><Messages /></AppLayout>} />
      <Route path="/notifications" element={<AppLayout><Notifications /></AppLayout>} />
      <Route path="/discover" element={<AppLayout><Discover /></AppLayout>} />
      <Route path="/post/:postId" element={<AppLayout><Post /></AppLayout>} />
      <Route path="/admin/users" element={<AppLayout><AdminUsers /></AppLayout>} />
      <Route path="/referrals" element={<AppLayout><Referrals /></AppLayout>} />
      <Route path="/premium" element={<AppLayout><Subscribers /></AppLayout>} />
      <Route path="/exclusive" element={<AppLayout><Exclusive /></AppLayout>} />
      <Route path="/install" element={<Install />} />
      <Route path="/~oauth/*" element={null} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function AppShell() {
  useTheme(); // applies dark/light class to <html>
  return (
    <>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <ErrorBoundary>
          <AppShell />
        </ErrorBoundary>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
