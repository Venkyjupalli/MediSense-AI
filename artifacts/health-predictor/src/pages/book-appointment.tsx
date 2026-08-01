import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, Link } from "wouter";
import { useGetDoctors, useCreateAppointment } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const TIME_SLOTS = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"];

const bookSchema = z.object({
  doctorId: z.string().min(1, "Please select a doctor"),
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time slot"),
  reason: z.string().min(5, "Please provide a brief reason for the visit"),
  notes: z.string().optional(),
});

type BookFormValues = z.infer<typeof bookSchema>;

export default function BookAppointment() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: doctors, isLoading: doctorsLoading } = useGetDoctors();

  console.log("Doctors:", doctors);
  console.log("Loading:", doctorsLoading);
  const createMutation = useCreateAppointment();

  const form = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      doctorId: "",
      date: "",
      time: "",
      reason: "",
      notes: "",
    },
  });

  const onSubmit = (values: BookFormValues) => {
    createMutation.mutate(
      { 
        data: {
          ...values,
          doctorId: parseInt(values.doctorId, 10)
        }
      },
      {
        onSuccess: () => {
          toast({ title: "Success", description: "Appointment booked successfully." });
          setLocation("/appointments");
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="p-6 max-w-2xl mx-auto w-full space-y-6">
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4 -ml-4">
          <Link href="/appointments">← Back to Appointments</Link>
        </Button>
        <h1 className="text-3xl font-bold font-display tracking-tight mb-2">Book Appointment</h1>
        <p className="text-muted-foreground">Schedule a consultation with one of our specialists.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="doctorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Doctor</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={doctorsLoading || createMutation.isPending}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={doctorsLoading ? "Loading doctors..." : "Choose a specialist"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {doctors?.map(doc => (
                          <SelectItem key={doc.id} value={doc.id.toString()}>
                            {doc.name} - {doc.specialty} ({doc.hospital})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} disabled={createMutation.isPending} min={new Date().toISOString().split("T")[0]} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time Slot</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={createMutation.isPending}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select time" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIME_SLOTS.map(t => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason for Visit</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Routine checkup, Persistent headache" {...field} disabled={createMutation.isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Any other details the doctor should know..." {...field} disabled={createMutation.isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Booking..." : "Confirm Booking"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
