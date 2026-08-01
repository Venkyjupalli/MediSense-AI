import { useGetSymptomHistory } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Activity, Clock, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function History() {
  const { data: history, isLoading } = useGetSymptomHistory();

  return (
    <div className="p-6 max-w-5xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight mb-2">Health History</h1>
          <p className="text-muted-foreground">Past symptom assessments and predictions.</p>
        </div>
        <Button asChild>
          <Link href="/symptom-checker">New Assessment</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : history?.length === 0 ? (
        <Card className="text-center py-16 bg-muted/20 border-dashed">
          <CardContent className="flex flex-col items-center">
            <div className="bg-primary/10 p-4 rounded-full mb-4">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No history found</h3>
            <p className="text-muted-foreground mb-6">You haven't completed any symptom assessments yet.</p>
            <Button asChild>
              <Link href="/symptom-checker">Start an Assessment</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {history?.map((record) => (
            <Link key={record.id} href={`/history/${record.id}`}>
              <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group">
                <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {format(new Date(record.createdAt), "MMM d, yyyy")}
                      </span>
                      <Badge className={`text-xs ${
                        record.urgencyLevel === "low" ? "bg-green-500" :
                        record.urgencyLevel === "medium" ? "bg-amber-500" :
                        record.urgencyLevel === "high" ? "bg-orange-500" :
                        "bg-red-500"
                      }`}>
                        {record.urgencyLevel.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <h3 className="text-lg font-bold text-foreground">
                      Top Match: {record.possibleConditions[0]?.name || "Unknown"}
                    </h3>
                    
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {record.symptoms.slice(0, 5).map(sym => (
                        <Badge key={sym} variant="outline" className="bg-muted/50 text-xs text-muted-foreground font-normal">
                          {sym}
                        </Badge>
                      ))}
                      {record.symptoms.length > 5 && (
                        <Badge variant="outline" className="bg-muted/50 text-xs text-muted-foreground font-normal">
                          +{record.symptoms.length - 5} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="hidden md:flex items-center justify-center h-10 w-10 rounded-full bg-muted group-hover:bg-primary/10 transition-colors">
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
