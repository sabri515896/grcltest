import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Article } from "@shared/schema";
import { SearchBar } from "@/components/SearchBar";
import { ArticleCard } from "@/components/ArticleCard";
import { Sparkles, TrendingUp, Shield, BookOpen } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");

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

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const filteredArticles = articles?.filter(article =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.summary.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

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
              <SearchBar onSearch={handleSearch} placeholder="Search for any topic..." />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {stats && (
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
              {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} found
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/import">
              <Button variant="outline" data-testid="button-import-wikipedia">
                Import from Wikipedia
              </Button>
            </Link>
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
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-24">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <BookOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No articles found</h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery ? 'Try a different search query' : 'Get started by creating your first article'}
            </p>
            <Link href="/article/new">
              <Button data-testid="button-create-first">
                Create First Article
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="container-articles">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
