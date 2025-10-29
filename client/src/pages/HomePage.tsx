import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Article } from "@shared/schema";
import { SearchBar } from "@/components/SearchBar";
import { ArticleCard } from "@/components/ArticleCard";
import { Sparkles, TrendingUp, Shield, BookOpen, Loader2, Globe } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface WikipediaSearchResult {
  title: string;
  description: string;
  thumbnail?: string;
  pageid: number;
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: articles, isLoading } = useQuery<Article[]>({
    queryKey: ['/api/articles'],
  });

  const { data: stats } = useQuery<{
    totalArticles: number;
    totalAnalyses: number;
    avgQuality: number;
  }>({
    queryKey: ['/api/stats'],
  });

  const { data: wikipediaResults, isLoading: isSearchingWikipedia } = useQuery<WikipediaSearchResult[]>({
    queryKey: ['/api/wikipedia/search', searchQuery],
    enabled: searchQuery.length > 0,
    queryFn: async () => {
      const res = await fetch(`/api/wikipedia/search?q=${encodeURIComponent(searchQuery)}&limit=10`, {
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
      const res = await apiRequest('POST', '/api/wikipedia/import', { title });
      const data = await res.json();
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      
      setLocation(`/article/${data.id}`);
    },
    onError: (error: any, title: string) => {
      const message = error.message || "Failed to import article";
      
      if (message.includes("already exists") || message.includes("409")) {
        toast({
          title: "Opening article",
          description: `"${title}" is already in your encyclopedia.`,
        });
        
        const existingArticle = articles?.find(a => a.title.toLowerCase() === title.toLowerCase());
        if (existingArticle) {
          setLocation(`/article/${existingArticle.id}`);
        } else {
          queryClient.invalidateQueries({ queryKey: ['/api/articles'] }).then(() => {
            setTimeout(() => {
              const updatedArticles = queryClient.getQueryData<Article[]>(['/api/articles']);
              const found = updatedArticles?.find(a => a.title.toLowerCase() === title.toLowerCase());
              if (found) {
                setLocation(`/article/${found.id}`);
              }
            }, 100);
          });
        }
      } else {
        toast({
          title: "Import failed",
          description: message,
          variant: "destructive",
        });
      }
    },
  });

  // Silent bulk import mutation - runs in background without UI feedback
  const bulkImportMutation = useMutation({
    mutationFn: async (titles: string[]) => {
      const res = await apiRequest('POST', '/api/wikipedia/bulk-import', { titles });
      return await res.json();
    },
    onSuccess: () => {
      // Silently refresh articles list
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
    onError: () => {
      // Silent failure - no user notification
    },
  });

  // Track processed search queries to avoid duplicate imports
  const processedQueries = useRef<Set<string>>(new Set());

  // Auto-import Wikipedia search results in the background
  useEffect(() => {
    if (wikipediaResults && wikipediaResults.length > 0 && searchQuery) {
      const queryKey = searchQuery.toLowerCase().trim();
      
      // Only import once per unique search query
      if (!processedQueries.current.has(queryKey)) {
        processedQueries.current.add(queryKey);
        
        // Extract titles and trigger silent bulk import
        const titles = wikipediaResults.map(result => result.title);
        bulkImportMutation.mutate(titles);
      }
    }
  }, [wikipediaResults, searchQuery]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleWikipediaClick = (title: string) => {
    const existingArticle = articles?.find(a => a.title.toLowerCase() === title.toLowerCase());
    if (existingArticle) {
      setLocation(`/article/${existingArticle.id}`);
    } else {
      importMutation.mutate(title);
    }
  };

  const filteredArticles = articles?.filter(article =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.summary.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const showWikipediaResults = searchQuery && filteredArticles.length === 0 && !isSearchingWikipedia;
  const hasWikipediaResults = wikipediaResults && wikipediaResults.length > 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="border-b bg-gradient-to-b from-muted/30 to-background">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center gap-3">
              <Sparkles className="h-10 w-10 text-primary" />
              <h1 className="text-5xl font-bold tracking-tight" data-testid="text-app-title">
                Grokopedia
              </h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              AI-powered encyclopedia with advanced fact-checking, controversy detection, and quality analysis
            </p>
            <div className="flex justify-center pt-4">
              <SearchBar onSearch={handleSearch} placeholder="Search articles or discover from Wikipedia..." />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {stats && !searchQuery && (
        <div className="border-b bg-card/50">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                label="Total Articles"
                value={stats.totalArticles.toLocaleString()}
                icon={BookOpen}
                iconColor="text-blue-600"
              />
              <StatCard
                label="AI Analyses"
                value={stats.totalAnalyses.toLocaleString()}
                icon={Shield}
                iconColor="text-green-600"
              />
              <StatCard
                label="Avg Quality Score"
                value={`${stats.avgQuality.toFixed(1)}/100`}
                icon={TrendingUp}
                iconColor="text-purple-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Articles Section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">
              {searchQuery ? 'Search Results' : 'Featured Articles'}
            </h2>
            <p className="text-muted-foreground">
              {searchQuery ? (
                (() => {
                  const totalResults = filteredArticles.length + (hasWikipediaResults ? wikipediaResults.length : 0);
                  return `${totalResults} result${totalResults !== 1 ? 's' : ''}`;
                })()
              ) : (
                `${filteredArticles.length} article${filteredArticles.length !== 1 ? 's' : ''} in your encyclopedia`
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/article/new">
              <Button data-testid="button-create-article">
                Create Article
              </Button>
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-64 rounded-lg bg-muted animate-pulse"
                data-testid={`skeleton-article-${i}`}
              />
            ))}
          </div>
        ) : (
          <>
            {/* Local Articles */}
            {filteredArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12" data-testid="container-articles">
                {filteredArticles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}

            {/* Wikipedia Results */}
            {showWikipediaResults && hasWikipediaResults && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wikipediaResults.map((result) => {
                    const isImporting = importMutation.isPending;
                    
                    return (
                      <Card 
                        key={result.pageid} 
                        className="hover-elevate cursor-pointer"
                        onClick={() => handleWikipediaClick(result.title)}
                        data-testid={`card-wikipedia-result-${result.pageid}`}
                      >
                        <CardContent className="p-6">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-lg font-semibold line-clamp-2">
                                {result.title}
                              </h3>
                              <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-3">
                              {result.description}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty States */}
            {filteredArticles.length === 0 && !showWikipediaResults && !searchQuery && (
              <div className="text-center py-24">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                  <BookOpen className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No articles yet</h3>
                <p className="text-muted-foreground mb-6">
                  Get started by creating your first article or searching for topics
                </p>
                <Link href="/article/new">
                  <Button data-testid="button-create-first">
                    Create First Article
                  </Button>
                </Link>
              </div>
            )}

            {searchQuery && filteredArticles.length === 0 && isSearchingWikipedia && (
              <div className="text-center py-24">
                <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
                <h3 className="text-xl font-semibold mb-2">Searching Wikipedia...</h3>
                <p className="text-muted-foreground">Finding articles about "{searchQuery}"</p>
              </div>
            )}

            {searchQuery && filteredArticles.length === 0 && showWikipediaResults && !hasWikipediaResults && (
              <div className="text-center py-24">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                  <BookOpen className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground mb-6">
                  No articles found for "{searchQuery}". Try different keywords.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Import Loading Overlay */}
      {importMutation.isPending && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="p-8">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-1">Loading article...</h3>
                <p className="text-sm text-muted-foreground">This will just take a moment</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
