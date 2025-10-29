import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Search, Download, Check, ExternalLink, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface WikipediaSearchResult {
  title: string;
  description: string;
  thumbnail?: string;
  pageid: number;
}

export default function Import() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [importingTitles, setImportingTitles] = useState<Set<string>>(new Set());

  const handleSearch = () => {
    setDebouncedQuery(searchQuery);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const { data: searchResults, isLoading: isSearching } = useQuery<WikipediaSearchResult[]>({
    queryKey: ['/api/wikipedia/search', debouncedQuery],
    enabled: debouncedQuery.length > 0,
    queryFn: async () => {
      const res = await fetch(`/api/wikipedia/search?q=${encodeURIComponent(debouncedQuery)}&limit=10`, {
        credentials: "include",
      });
      if (!res.ok) {
        const text = (await res.text()) || res.statusText;
        throw new Error(`${res.status}: ${text}`);
      }
      return await res.json();
    },
  });

  const importMutation = useMutation({
    mutationFn: async (title: string) => {
      setImportingTitles(prev => new Set(prev).add(title));
      const res = await apiRequest('POST', '/api/wikipedia/import', { title });
      return await res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Article imported!",
        description: `"${data.title}" has been added to your encyclopedia.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      
      setTimeout(() => {
        setLocation(`/article/${data.id}`);
      }, 1000);
    },
    onError: (error: any, title: string) => {
      const message = error.message || "Failed to import article";
      
      if (message.includes("already exists")) {
        toast({
          title: "Article exists",
          description: `"${title}" is already in your encyclopedia.`,
          variant: "default",
        });
      } else {
        toast({
          title: "Import failed",
          description: message,
          variant: "destructive",
        });
      }
    },
    onSettled: (_data, _error, title) => {
      setImportingTitles(prev => {
        const next = new Set(prev);
        next.delete(title);
        return next;
      });
    },
  });

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Import from Wikipedia</h1>
        <p className="text-muted-foreground">
          Search and import articles from Wikipedia to add to your encyclopedia. 
          Imported articles can be analyzed with AI-powered tools.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Search Wikipedia</CardTitle>
          <CardDescription>
            Enter keywords to find articles you want to import
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-testid="input-search-wikipedia"
                placeholder="Search for articles (e.g., Artificial Intelligence, Quantum Computing)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pl-9"
              />
            </div>
            <Button 
              data-testid="button-search"
              onClick={handleSearch}
              disabled={!searchQuery.trim() || isSearching}
            >
              {isSearching ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {debouncedQuery && searchResults && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">
              Search Results
              <Badge variant="secondary" className="ml-2">
                {searchResults.length} articles
              </Badge>
            </h2>
          </div>

          {searchResults.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No articles found for "{debouncedQuery}". Try different keywords.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {searchResults.map((result) => {
                const isImporting = importingTitles.has(result.title);
                
                return (
                  <Card 
                    key={result.pageid} 
                    className="hover-elevate"
                    data-testid={`card-search-result-${result.pageid}`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                            {result.title}
                            <a
                              href={`https://en.wikipedia.org/wiki/${encodeURIComponent(result.title)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex"
                              data-testid={`link-wikipedia-${result.pageid}`}
                            >
                              <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            </a>
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {result.description}
                          </p>
                        </div>
                        <Button
                          data-testid={`button-import-${result.pageid}`}
                          onClick={() => importMutation.mutate(result.title)}
                          disabled={isImporting}
                          size="sm"
                        >
                          {isImporting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Importing
                            </>
                          ) : (
                            <>
                              <Download className="mr-2 h-4 w-4" />
                              Import
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!debouncedQuery && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Start Searching</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Enter a topic in the search box above to find Wikipedia articles. 
              Click "Import" to add any article to your encyclopedia.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
