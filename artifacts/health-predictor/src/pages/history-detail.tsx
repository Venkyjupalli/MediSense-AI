import { useParams, Link } from "wouter";
import { useGetPrediction, getGetPredictionQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import { Calendar, Activity, AlertCircle } from "lucide-react";

export default function HistoryDetail() {
  const { id } = useParams<{ id: string }>();
  const predictionId = parseInt(id || "0", 10);
  
  const { data: record, isLoading } = useGetPrediction(predictionId, { 
    query: { 
      enabled: !!predictionId, 
      queryKey: getGetPredictionQueryKey(predictionId) 
    } 
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto w-full space-y-6">
        <Skeleton className="h-10 w-32 mb-8" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="p-6 text-center max-w-4xl mx-auto w-full mt-20">
        <h2 className="text-2xl font-bold mb-4">Record not found</h2>
        <Button asChild><Link href="/history">Back to History</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto w-full space-y-6">
      <Button variant="ghost" asChild className="mb-2 -ml-4">
        <Link href="/history">← Back to History</Link>
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight mb-2">Assessment Results</h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(record.createdAt), "MMMM d, yyyy 'at' h:mm a")}</span>
          </div>
        </div>
        <Badge className={`text-sm px-4 py-1.5 ${
          record.urgencyLevel === "low" ? "bg-green-500 hover:bg-green-600" :
          record.urgencyLevel === "medium" ? "bg-amber-500 hover:bg-amber-600" :
          record.urgencyLevel === "high" ? "bg-orange-500 hover:bg-orange-600" :
          "bg-red-500 hover:bg-red-600"
        }`}>
          {record.urgencyLevel.toUpperCase()} URGENCY
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" /> 
                Reported Symptoms
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                {record.symptoms.map(sym => (
                  <Badge key={sym} variant="secondary" className="px-3 py-1 text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20">{sym}</Badge>
                ))}
              </div>
              <div className="flex gap-6 pt-4 border-t text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs uppercase font-semibold mb-1">Duration</span>
                  <span className="font-medium">{record.duration}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs uppercase font-semibold mb-1">Severity</span>
                  <span className="font-medium capitalize">{record.severity}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Possible Conditions</CardTitle>
              <CardDescription>AI-generated probability matches</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {record.possibleConditions.map((condition, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm items-end">
                    <span className="font-bold text-foreground">{condition.name}</span>
                    <span className="text-muted-foreground font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">{condition.probability}% Match</span>
                  </div>
                  <Progress value={condition.probability} className="h-2" />
                  <p className="text-sm text-muted-foreground pt-1">{condition.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-primary">
                <AlertCircle className="h-5 w-5" />
                Recommendation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed font-medium text-foreground/90">
                {record.recommendation}
              </p>
              
              <div className="mt-6 space-y-3">
                <h4 className="text-xs font-semibold uppercase text-muted-foreground">Suggested Specialists</h4>
                <div className="flex flex-wrap gap-2">
                  {record.possibleConditions[0]?.specialists?.map(spec => (
                    <Badge key={spec} variant="outline" className="bg-background">{spec}</Badge>
                  ))}
                </div>
                <Button asChild className="w-full mt-4">
                  <Link href="/appointments/book">Book Appointment</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
