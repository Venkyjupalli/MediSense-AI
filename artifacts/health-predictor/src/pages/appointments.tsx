import { useGetAppointments, useCancelAppointment, getGetAppointmentsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Calendar as CalendarIcon, Clock, MapPin, User as UserIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function Appointments() {
  const { data: appointments, isLoading } = useGetAppointments();
  const cancelMutation = useCancelAppointment();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleCancel = (id: number) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    
    cancelMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetAppointmentsQueryKey() });
          toast({ title: "Appointment Cancelled", description: "Your appointment has been cancelled successfully." });
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="p-6 max-w-5xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight mb-2">Appointments</h1>
          <p className="text-muted-foreground">Manage your scheduled consultations.</p>
        </div>
        <Button asChild>
          <Link href="/appointments/book">Book Appointment</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : appointments?.length === 0 ? (
        <Card className="text-center py-16 bg-muted/20 border-dashed">
          <CardContent className="flex flex-col items-center">
            <div className="bg-primary/10 p-4 rounded-full mb-4">
              <CalendarIcon className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No appointments scheduled</h3>
            <p className="text-muted-foreground mb-6">You don't have any upcoming or past appointments.</p>
            <Button asChild>
              <Link href="/appointments/book">Book Your First Appointment</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {appointments?.map(apt => (
            <Card key={apt.id} className={`overflow-hidden ${apt.status === "cancelled" ? "opacity-60" : ""}`}>
              <div className={`h-2 w-full ${
                apt.status === "scheduled" ? "bg-primary" : 
                apt.status === "completed" ? "bg-green-500" : 
                "bg-destructive"
              }`} />
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <UserIcon className="h-4 w-4 text-muted-foreground" />
                      {apt.doctor.name}
                    </CardTitle>
                    <CardDescription>{apt.doctor.specialty}</CardDescription>
                  </div>
                  <Badge variant={
                    apt.status === "scheduled" ? "default" :
                    apt.status === "completed" ? "secondary" : "destructive"
                  } className="capitalize">
                    {apt.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6 bg-muted/30 p-3 rounded-lg text-sm">
                  <div className="flex items-center gap-2 text-foreground">
                    <CalendarIcon className="h-4 w-4 text-primary" />
                    <span>{format(new Date(apt.date), "MMMM d, yyyy")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>{apt.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{apt.doctor.hospital}</span>
                  </div>
                </div>
                
                <div className="text-sm border-t pt-4 space-y-1">
                  <span className="text-muted-foreground block text-xs uppercase font-medium">Reason for visit</span>
                  <p className="text-foreground">{apt.reason}</p>
                </div>

                {apt.status === "scheduled" && (
                  <div className="flex justify-end pt-4 mt-4 border-t">
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleCancel(apt.id)} disabled={cancelMutation.isPending}>
                      Cancel Appointment
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
