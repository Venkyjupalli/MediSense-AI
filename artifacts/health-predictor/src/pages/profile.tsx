import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Mail, Calendar, Phone, Droplet, Users } from "lucide-react";
import { format } from "date-fns";

export default function Profile() {
  const { user, logout } = useAuth();
  
  if (!user) return null;

  return (
    <div className="p-6 max-w-3xl mx-auto w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight mb-2">My Profile</h1>
        <p className="text-muted-foreground">Manage your personal information and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 text-center bg-primary/5 border-primary/10">
          <CardContent className="pt-8 pb-6 flex flex-col items-center">
            <Avatar className="h-28 w-28 border-4 border-background shadow-lg mb-6">
              <AvatarFallback className="bg-primary text-primary-foreground font-display text-4xl">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold font-display">{user.name}</h2>
            <p className="text-sm text-muted-foreground mb-6">{user.email}</p>
            <div className="w-full space-y-3">
              <Button variant="outline" className="w-full" disabled>Edit Profile</Button>
              <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={logout}>Sign Out</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="border-b bg-muted/20">
            <CardTitle className="text-lg">Personal Information</CardTitle>
            <CardDescription>Your health profile basics</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              <div className="flex flex-col sm:flex-row p-6 gap-2 sm:gap-6">
                <div className="w-48 text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" /> Full Name
                </div>
                <div className="font-medium text-foreground">{user.name}</div>
              </div>
              <div className="flex flex-col sm:flex-row p-6 gap-2 sm:gap-6">
                <div className="w-48 text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Mail className="h-4 w-4" /> Email Address
                </div>
                <div className="font-medium text-foreground">{user.email}</div>
              </div>
              <div className="flex flex-col sm:flex-row p-6 gap-2 sm:gap-6">
                <div className="w-48 text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4" /> Phone Number
                </div>
                <div className="font-medium text-foreground">{user.phone || "Not provided"}</div>
              </div>
              <div className="flex flex-col sm:flex-row p-6 gap-2 sm:gap-6">
                <div className="w-48 text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Date of Birth
                </div>
                <div className="font-medium text-foreground">
                  {user.dateOfBirth ? format(new Date(user.dateOfBirth), "MMMM d, yyyy") : "Not provided"}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row p-6 gap-2 sm:gap-6">
                <div className="w-48 text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" /> Gender
                </div>
                <div className="font-medium text-foreground capitalize">{user.gender || "Not provided"}</div>
              </div>
              <div className="flex flex-col sm:flex-row p-6 gap-2 sm:gap-6">
                <div className="w-48 text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Droplet className="h-4 w-4 text-red-500" /> Blood Type
                </div>
                <div className="font-medium text-foreground">{user.bloodType || "Not provided"}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
