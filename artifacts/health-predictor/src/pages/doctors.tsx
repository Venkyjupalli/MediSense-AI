import { useState } from "react";
import { Link } from "wouter";
import { useGetDoctors, getGetDoctorsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin, Award, DollarSign } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SPECIALTIES = ["All", "Cardiology", "Neurology", "General Practice", "Dermatology", "Pediatrics"];

export default function Doctors() {
  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  
  const { data: doctors, isLoading } = useGetDoctors(
    specialtyFilter !== "All" ? { specialty: specialtyFilter } : undefined,
    { query: { queryKey: getGetDoctorsQueryKey(specialtyFilter !== "All" ? { specialty: specialtyFilter } : undefined) } }
  );

  return (
    <div className="p-6 max-w-6xl mx-auto w-full space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight mb-2">Find a Specialist</h1>
          <p className="text-muted-foreground">Book consultations with top-rated medical professionals.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pb-4 border-b">
        {SPECIALTIES.map(s => (
          <Badge 
            key={s} 
            variant={specialtyFilter === s ? "default" : "secondary"}
            className="cursor-pointer px-4 py-2 text-sm rounded-full transition-colors"
            onClick={() => setSpecialtyFilter(s)}
          >
            {s}
          </Badge>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 w-full rounded-none" />
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full mt-4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : doctors?.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed">
          <p className="text-muted-foreground text-lg">No doctors found for this specialty.</p>
          <Button variant="link" onClick={() => setSpecialtyFilter("All")} className="mt-2 text-primary">Clear Filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors?.map(doctor => (
            <Card key={doctor.id} className="overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
              <div className="h-24 bg-primary/10 relative">
                <div className="absolute -bottom-10 left-6">
                  <Avatar className="h-20 w-20 border-4 border-card shadow-sm">
                    {doctor.imageUrl && <AvatarImage src={doctor.imageUrl} alt={doctor.name} />}
                    <AvatarFallback className="bg-primary text-primary-foreground font-display text-xl">
                      {doctor.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              
              <CardHeader className="pt-12 pb-2">
                <div className="flex justify-between items-start mb-1">
                  <CardTitle className="text-xl">{doctor.name}</CardTitle>
                  <div className="flex items-center gap-1 text-sm font-medium text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-2 py-1 rounded-md">
                    <Star className="h-3 w-3 fill-current" />
                    {doctor.rating}
                  </div>
                </div>
                <Badge variant="outline" className="w-fit bg-background">{doctor.specialty}</Badge>
              </CardHeader>
              
              <CardContent className="space-y-4 flex-1">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{doctor.hospital}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-primary" />
                    <span>{doctor.experience} years experience</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span>${doctor.consultationFee} consultation fee</span>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="pt-4 border-t flex gap-3 bg-muted/10">
                <Button asChild variant="outline" className="flex-1">
                  <Link href={`/doctors/${doctor.id}`}>Profile</Link>
                </Button>
                <Button asChild className="flex-1">
                  <Link href="/appointments/book">Book Now</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
