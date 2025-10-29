import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, AlertCircle, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Claim } from "@shared/schema";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ClaimCardProps {
  claim: Claim;
  index: number;
}

export function ClaimCard({ claim, index }: ClaimCardProps) {
  const [showSources, setShowSources] = useState(false);

  const getStatusIcon = () => {
    switch (claim.status) {
      case 'verified':
        return <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />;
      case 'disputed':
        return <XCircle className="h-5 w-5 text-red-600 shrink-0" />;
      case 'unverified':
        return <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0" />;
    }
  };

  const getStatusBadge = () => {
    const variants = {
      verified: 'default' as const,
      disputed: 'destructive' as const,
      unverified: 'secondary' as const,
    };
    
    return (
      <Badge variant={variants[claim.status]} data-testid={`badge-status-${index}`}>
        {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
      </Badge>
    );
  };

  return (
    <Card className="border-l-4" style={{
      borderLeftColor: claim.status === 'verified' ? 'hsl(142 71% 45%)' : 
                       claim.status === 'disputed' ? 'hsl(0 72% 50%)' : 
                       'hsl(45 93% 47%)'
    }}>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            {getStatusIcon()}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-medium text-base leading-relaxed" data-testid={`text-claim-${index}`}>
                  "{claim.claim}"
                </p>
                {getStatusBadge()}
              </div>
              
              <div className="flex items-center gap-4 text-sm mb-3">
                <div data-testid={`text-confidence-${index}`}>
                  <span className="text-muted-foreground">Confidence: </span>
                  <span className="font-mono font-semibold">{claim.confidence}%</span>
                </div>
                <div data-testid={`text-sources-count-${index}`}>
                  <span className="text-muted-foreground">Sources: </span>
                  <span className="font-semibold">{claim.sources.length}</span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4" data-testid={`text-explanation-${index}`}>
                {claim.explanation}
              </p>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSources(!showSources)}
                className="gap-2"
                data-testid={`button-toggle-sources-${index}`}
              >
                {showSources ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                {showSources ? 'Hide' : 'Show'} Sources
              </Button>

              {showSources && (
                <div className="mt-4 space-y-2" data-testid={`container-sources-${index}`}>
                  {claim.sources.map((source, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-3 rounded-md bg-muted/50 hover-elevate"
                      data-testid={`source-${index}-${idx}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-sm hover:underline flex items-center gap-1"
                            data-testid={`link-source-${index}-${idx}`}
                          >
                            {source.title}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                      <Badge variant="outline" className="shrink-0" data-testid={`badge-reliability-${index}-${idx}`}>
                        {source.reliability_score}/100
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
