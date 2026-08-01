import { useParams, Link } from "wouter";
import { useGetDoctor, getGetDoctorQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Award, DollarSign, Calendar, Clock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const doctorId = parseInt(id || "0", 10);
  
  const { data: doctor, isLoading } = useGetDoctor(doctorId, { 
    query: { 
      enabled: !!doctorId, 
      queryKey: getGetDoctorQueryKey(doctorId) 
    } 
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto w-full space-y-6">
        <Skeleton className="h-10 w-32 mb-8" />
        <Card>
          <CardContent className="p-8 space-y-6">
            <div className="flex gap-6">
              <Skeleton className="h-32 w-32 rounded-full" />
              <div className="space-y-4 flex-1">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="p-6 text-center max-w-4xl mx-auto w-full mt-20">
        <h2 className="text-2xl font-bold mb-4">Doctor not found</h2>
        <Button asChild><Link href="/doctors">Back to Doctors</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto w-full space-y-8">
      <Button variant="ghost" asChild className="mb-2 -ml-4">
        <Link href="/doctors">← Back to Doctors</Link>
      </Button>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <Avatar className="h-32 w-32 border-4 border-card shadow-lg ring-1 ring-border">
              {doctor.imageUrl && <AvatarImage src={doctor.imageUrl} alt={doctor.name} />}
              <AvatarFallback className="bg-primary/10 text-primary font-display text-4xl">
                {doctor.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            
            <div className="space-y-3 flex-1 pt-2">
              <div>
                <h1 className="text-3xl font-bold font-display">{doctor.name}</h1>
                <p className="text-lg text-primary font-medium">{doctor.specialty}</p>
              </div>
              
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{doctor.hospital}</span>
                <span className="flex items-center gap-1.5"><Award className="h-4 w-4" />{doctor.experience} Years Exp.</span>
                <span className="flex items-center gap-1.5 font-medium text-amber-600">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {doctor.rating} ({doctor.reviewCount} reviews)
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold font-display">About Doctor</h2>
            <p className="text-muted-foreground leading-relaxed">
              {doctor.bio}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20 shadow-md">
            <CardContent className="p-6 space-y-6">
              <div className="text-center pb-4 border-b">
                <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Consultation Fee</span>
                <div className="text-3xl font-bold text-foreground mt-1">${doctor.consultationFee}</div>
              </div>
              
              <Button asChild size="lg" className="w-full text-base h-12 shadow-sm rounded-xl">
                <Link href="/appointments/book">Book Appointment</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> Availability
              </h3>
              <div className="flex flex-wrap gap-2">
                {doctor.availability.map((day, i) => (
                  <Badge key={i} variant="secondary" className="px-3 py-1 font-medium">{day}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
