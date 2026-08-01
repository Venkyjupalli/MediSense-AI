import { useState } from "react";
import { useLocation } from "wouter";
import { useAnalyzeSymptoms } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

const SYMPTOMS_LIST = [
  "headache", "fever", "cough", "fatigue", "nausea", "sore throat", 
  "chest pain", "back pain", "joint pain", "shortness of breath", 
  "abdominal pain", "dizziness", "runny nose", "vomiting", "muscle ache"
];

const DURATIONS = ["less than a day", "1-3 days", "3-7 days", "more than a week"];
const SEVERITIES = ["mild", "moderate", "severe"];

export default function SymptomChecker() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const analyzeMutation = useAnalyzeSymptoms();
  
  const [step, setStep] = useState(1);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [duration, setDuration] = useState("");
  const [severity, setSeverity] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<any>(null);

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(sym) ? prev.filter(s => s !== sym) : [...prev, sym]
    );
  };

  const handleAnalyze = () => {
    if (selectedSymptoms.length === 0 || !duration || !severity) {
      toast({ title: "Incomplete", description: "Please provide all required information.", variant: "destructive" });
      return;
    }

    analyzeMutation.mutate(
      {
        data: {
          symptoms: selectedSymptoms,
          duration,
          severity,
          age: user?.dateOfBirth ? new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear() : null,
          gender: user?.gender,
          additionalNotes: notes
        }
      },
      {
        onSuccess: (data) => {
          setResult(data);
          setStep(4);
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto w-full space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight mb-2">Symptom Checker</h1>
        <p className="text-muted-foreground">Get an AI-powered assessment of your health concerns.</p>
      </div>

      {step < 4 && (
        <div className="mb-8 space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Step {step} of 3</span>
            <span className="text-muted-foreground">
              {step === 1 ? "Symptoms" : step === 2 ? "Details" : "Additional Info"}
            </span>
          </div>
          <Progress value={(step / 3) * 100} className="h-2" />
        </div>
      )}

      {step === 1 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardHeader>
            <CardTitle>What symptoms are you experiencing?</CardTitle>
            <CardDescription>Select all that apply.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {SYMPTOMS_LIST.map(sym => (
                <Badge 
                  key={sym}
                  variant={selectedSymptoms.includes(sym) ? "default" : "outline"}
                  className="cursor-pointer text-sm py-2 px-4 rounded-full transition-all"
                  onClick={() => toggleSymptom(sym)}
                >
                  {sym}
                </Badge>
              ))}
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={() => setStep(2)} disabled={selectedSymptoms.length === 0}>
                Continue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardHeader>
            <CardTitle>How long and how severe?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Duration</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {DURATIONS.map(d => (
                  <Button 
                    key={d} 
                    variant={duration === d ? "default" : "outline"}
                    onClick={() => setDuration(d)}
                    className="h-auto py-3"
                  >
                    {d}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Severity</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {SEVERITIES.map(s => (
                  <Button 
                    key={s} 
                    variant={severity === s ? "default" : "outline"}
                    onClick={() => setSeverity(s)}
                    className="h-auto py-3 capitalize"
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)} disabled={!duration || !severity}>
                Continue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardHeader>
            <CardTitle>Additional Notes</CardTitle>
            <CardDescription>Anything else we should know? (Optional)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Textarea 
              placeholder="Describe your symptoms in more detail..." 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[150px]"
            />
            <div className="flex justify-between pt-4">
              <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
              <Button onClick={handleAnalyze} disabled={analyzeMutation.isPending}>
                {analyzeMutation.isPending ? "Analyzing..." : "Analyze Symptoms"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="border-primary/20 shadow-md">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl font-bold text-primary mb-2">Assessment Complete</CardTitle>
                  <CardDescription>Based on {selectedSymptoms.join(", ")}</CardDescription>
                </div>
                <Badge className={`text-sm px-3 py-1 ${
                  result.urgencyLevel === "low" ? "bg-green-500 hover:bg-green-600" :
                  result.urgencyLevel === "medium" ? "bg-amber-500 hover:bg-amber-600" :
                  result.urgencyLevel === "high" ? "bg-orange-500 hover:bg-orange-600" :
                  "bg-red-500 hover:bg-red-600"
                }`}>
                  {result.urgencyLevel.toUpperCase()} URGENCY
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/50 p-4 rounded-xl">
                <h3 className="font-semibold mb-2">Recommendation</h3>
                <p className="text-sm text-foreground/80">{result.recommendation}</p>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Possible Conditions</h3>
                <div className="space-y-4">
                  {result.possibleConditions.map((condition: any, i: number) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{condition.name}</span>
                        <span className="text-muted-foreground">{condition.probability}% Match</span>
                      </div>
                      <Progress value={condition.probability} className="h-2" />
                      <p className="text-xs text-muted-foreground">{condition.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t flex flex-col sm:flex-row gap-4">
                <Button className="flex-1" onClick={() => setLocation("/appointments/book")}>
                  Book Appointment
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => {
                  setStep(1);
                  setSelectedSymptoms([]);
                  setDuration("");
                  setSeverity("");
                  setNotes("");
                }}>
                  Start New Check
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
