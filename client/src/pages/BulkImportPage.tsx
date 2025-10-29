import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface BulkImportResult {
  successful: Array<{ title: string; data: any }>;
  failed: Array<{ title: string; error: string }>;
  skipped: Array<{ title: string; reason: string }>;
  total: number;
  savedCount: number;
}

export default function BulkImportPage() {
  const [titlesInput, setTitlesInput] = useState("");
  const [results, setResults] = useState<BulkImportResult | null>(null);

  const bulkImportMutation = useMutation({
    mutationFn: async (titles: string[]) => {
      const res = await apiRequest('POST', '/api/wikipedia/bulk-import', { titles });
      return await res.json();
    },
    onSuccess: (data: BulkImportResult) => {
      setResults(data);
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
    onError: (error: any) => {
      console.error('Bulk import error:', error);
    },
  });

  const handleImport = () => {
    const titles = titlesInput
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (titles.length === 0) return;

    setResults(null);
    bulkImportMutation.mutate(titles);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
            Bulk Wikipedia Import
          </h1>
          <p className="text-muted-foreground">
            Import multiple Wikipedia articles at once. Enter article titles, one per line.
          </p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Article Titles</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Enter article titles, one per line:&#10;Artificial Intelligence&#10;Machine Learning&#10;Neural Networks"
              value={titlesInput}
              onChange={(e) => setTitlesInput(e.target.value)}
              rows={10}
              className="font-mono text-sm"
              data-testid="textarea-titles"
            />
            <Button
              onClick={handleImport}
              disabled={bulkImportMutation.isPending || titlesInput.trim().length === 0}
              data-testid="button-import"
            >
              {bulkImportMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {bulkImportMutation.isPending ? 'Importing...' : 'Import Articles'}
            </Button>
          </CardContent>
        </Card>

        {results && (
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Import Results</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-md">
                  <div className="text-2xl font-bold">{results.total}</div>
                  <div className="text-sm text-muted-foreground">Total</div>
                </div>
                <div className="text-center p-4 bg-green-500/10 rounded-md">
                  <div className="text-2xl font-bold text-green-600">{results.savedCount}</div>
                  <div className="text-sm text-muted-foreground">Imported</div>
                </div>
                <div className="text-center p-4 bg-yellow-500/10 rounded-md">
                  <div className="text-2xl font-bold text-yellow-600">{results.skipped.length}</div>
                  <div className="text-sm text-muted-foreground">Skipped</div>
                </div>
                <div className="text-center p-4 bg-red-500/10 rounded-md">
                  <div className="text-2xl font-bold text-red-600">{results.failed.length}</div>
                  <div className="text-sm text-muted-foreground">Failed</div>
                </div>
              </div>

              {/* Successful Imports */}
              {results.successful.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Successfully Imported ({results.savedCount})
                  </h3>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {results.successful.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 bg-green-500/5 rounded">
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                        <span className="text-sm" data-testid={`text-success-${idx}`}>{item.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Skipped Articles */}
              {results.skipped.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    Skipped ({results.skipped.length})
                  </h3>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {results.skipped.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 p-2 bg-yellow-500/5 rounded">
                        <AlertCircle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 text-sm">
                          <div className="font-medium" data-testid={`text-skipped-${idx}`}>{item.title}</div>
                          <div className="text-muted-foreground text-xs">{item.reason}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed Imports */}
              {results.failed.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    Failed ({results.failed.length})
                  </h3>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {results.failed.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 p-2 bg-red-500/5 rounded">
                        <XCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 text-sm">
                          <div className="font-medium" data-testid={`text-failed-${idx}`}>{item.title}</div>
                          <div className="text-muted-foreground text-xs">{item.error}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
