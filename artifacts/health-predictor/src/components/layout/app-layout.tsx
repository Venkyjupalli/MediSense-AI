import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, Stethoscope, Calendar, Users, History, Lightbulb, User as UserIcon, LogOut, Menu, Bot } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLogoutUser } from "@workspace/api-client-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/symptom-checker", label: "Symptom Checker", icon: Stethoscope },
  { href: "/appointments", label: "Appointments", icon: Calendar },
  { href: "/doctors", label: "Find a Doctor", icon: Users },
  { href: "/history", label: "Health History", icon: History },
  { href: "/health-tips", label: "Health Tips", icon: Lightbulb },
  { href: "/ai-assistant", label: "AI Assistant", icon: Bot },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const logoutMutation = useLogoutUser();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        logout();
      }
    });
  };

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <div className="flex flex-col gap-1 w-full">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.startsWith(item.href);
        return (
          <Link 
            key={item.href} 
            href={item.href}
            onClick={onClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
              isActive 
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-muted/20">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-background/50 backdrop-blur-xl sticky top-0 h-screen">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-primary group">
            <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
              <Activity className="h-5 w-5" />
            </div>
            <span className="font-display font-semibold text-xl tracking-tight text-foreground">MediSense</span>
          </Link>
        </div>
        
        <div className="px-4 flex-1">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-3">Menu</div>
          <NavLinks />
        </div>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-muted/50 border border-muted">
            <Avatar className="h-9 w-9 border border-background">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-medium truncate">{user?.name}</span>
              <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <Link href="/profile" className="flex-1 text-xs font-medium text-center py-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              Profile
            </Link>
            <button 
              onClick={handleLogout}
              className="flex-1 text-xs font-medium text-center py-2 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Layout */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md px-4 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-primary">
            <Activity className="h-5 w-5" />
            <span className="font-display font-semibold text-lg text-foreground">MediSense</span>
          </Link>
          
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 flex flex-col p-0">
              <div className="p-6 border-b">
                <div className="flex items-center gap-2 text-primary">
                  <Activity className="h-5 w-5" />
                  <span className="font-display font-semibold text-xl text-foreground">MediSense</span>
                </div>
              </div>
              <div className="p-4 flex-1">
                <NavLinks onClick={() => setIsMobileMenuOpen(false)} />
              </div>
              <div className="p-4 border-t">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{user?.name}</span>
                    <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="text-xs text-primary hover:underline">View Profile</Link>
                  </div>
                </div>
                <Button variant="outline" className="w-full justify-start text-muted-foreground" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}