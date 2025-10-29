import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, TrendingUp } from "lucide-react";
import { RecentDevelopment } from "@shared/schema";

interface UpdateCardProps {
  update: RecentDevelopment;
  index: number;
}

export function UpdateCard({ update, index }: UpdateCardProps) {
  const formattedDate = new Date(update.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const getRelevanceColor = () => {
    if (update.relevance_score >= 90) return 'text-green-600';
    if (update.relevance_score >= 75) return 'text-yellow-600';
    return 'text-muted-foreground';
  };

  return (
    <Card className="hover-elevate">
      <CardContent className="pt-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <a
                href={update.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-base hover:underline flex items-start gap-2"
                data-testid={`link-update-${index}`}
              >
                <span className="flex-1">{update.headline}</span>
                <ExternalLink className="h-4 w-4 shrink-0 mt-0.5" />
              </a>
            </div>
          </div>

          <p className="text-sm text-muted-foreground" data-testid={`text-summary-${index}`}>
            {update.summary}
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <Badge variant="outline" data-testid={`badge-source-${index}`}>
              {update.source}
            </Badge>
            <span className="text-xs text-muted-foreground" data-testid={`text-date-${index}`}>
              {formattedDate}
            </span>
            <div className={`flex items-center gap-1 text-sm ${getRelevanceColor()}`} data-testid={`text-relevance-${index}`}>
              <TrendingUp className="h-4 w-4" />
              <span className="font-mono font-semibold">{update.relevance_score}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
