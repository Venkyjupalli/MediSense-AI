import { useEffect, useState } from "react";
import { getBaseUrl, type HealthTip } from "@workspace/api-client-react";

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Clock, AlertCircle } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const CATEGORIES = [
  "All",
  "Nutrition",
  "Mental Health",
  "Fitness",
  "Preventive Care",
  "Sleep",
];

export default function HealthTips() {
  const [tips, setTips] = useState<HealthTip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [selectedTip, setSelectedTip] = useState<HealthTip | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  // The backend generates tips per category on request (there's no
  // client-side "All" concept server-side), so the category filter needs to
  // trigger a real refetch rather than filtering a single cached batch.
  useEffect(() => {
    const controller = new AbortController();

    async function loadTips() {
      setIsLoading(true);
      setError(null);
      try {
        const apiBaseUrl = getBaseUrl() ?? "";
        const query = filter !== "All" ? `?category=${encodeURIComponent(filter)}` : "";
        const response = await fetch(`${apiBaseUrl}/api/health-tips${query}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch health tips");
        }

        const data: HealthTip[] = await response.json();
        setTips(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error loading health tips:", err);
        setError("We couldn't load health tips right now. Please try again.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadTips();
    return () => controller.abort();
  }, [filter, reloadToken]);

  const filteredTips = tips;

  return (
    <div className="p-6 max-w-6xl mx-auto w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight mb-2">
          Health Resources
        </h1>
        <p className="text-muted-foreground">
          Expert articles and wellness tips curated for you.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 pb-4 border-b">
        {CATEGORIES.map((category) => (
          <Badge
            key={category}
            variant={filter === category ? "default" : "secondary"}
            className="cursor-pointer px-4 py-2 text-sm rounded-full"
            onClick={() => setFilter(category)}
          >
            {category}
          </Badge>
        ))}
      </div>

      {error ? (
        <div className="text-center py-20 border rounded-xl space-y-4">
          <AlertCircle className="h-8 w-8 text-destructive mx-auto" />
          <p className="text-muted-foreground">{error}</p>
          <Button variant="secondary" onClick={() => setReloadToken((n) => n + 1)}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item}>
              <Skeleton className="h-40 w-full rounded-none" />
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredTips.length === 0 ? (
        <div className="text-center py-20 border rounded-xl">
          <p className="text-muted-foreground">
            No articles found for this category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTips.map((tip) => (
            <Card
              key={tip.id}
              className="cursor-pointer hover:shadow-lg transition"
              onClick={() => setSelectedTip(tip)}
            >
              <div className="h-40 bg-muted flex items-center justify-center">
                {tip.imageUrl ? (
                  <img
                    src={tip.imageUrl}
                    alt={tip.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="h-10 w-10 text-primary/40" />
                )}
              </div>

              <CardHeader>
                <Badge className="w-fit mb-2">{tip.category}</Badge>

                <CardTitle>{tip.title}</CardTitle>
              </CardHeader>

              <CardContent>
                <p className="line-clamp-3 text-sm text-muted-foreground">
                  {tip.content}
                </p>
              </CardContent>

              <CardFooter className="flex justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {tip.readTime} min read
                </span>

                <span className="text-primary">
                  Read More →
                </span>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={selectedTip !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTip(null);
          }
        }}
      >
        <DialogContent className="max-w-3xl">
          {selectedTip && (
            <div className="space-y-6">
              <Badge>{selectedTip.category}</Badge>

              <h2 className="text-3xl font-bold">
                {selectedTip.title}
              </h2>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {selectedTip.readTime} min read
              </div>

              <p className="leading-8 whitespace-pre-wrap">
                {selectedTip.content}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}