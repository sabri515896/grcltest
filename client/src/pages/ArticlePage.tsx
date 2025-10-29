import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Article } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, Shield, AlertTriangle, BarChart3, TrendingUp, Clock, FileText, BookOpen } from "lucide-react";
import { useState } from "react";

export default function ArticlePage() {
  const [, params] = useRoute("/article/:id");
  const articleId = params?.id;
  const [activeView, setActiveView] = useState<'content' | 'analysis'>('content');

  const { data: article, isLoading } = useQuery<Article>({
    queryKey: [`/api/articles/${articleId}`],
    enabled: !!articleId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="space-y-6">
            <div className="h-8 w-32 bg-muted animate-pulse rounded" />
            <div className="h-12 bg-muted animate-pulse rounded" />
            <div className="h-64 bg-muted animate-pulse rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Article not found</h2>
          <p className="text-muted-foreground mb-6">The article you're looking for doesn't exist</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(article.lastModified).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Articles
            </Button>
          </Link>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-tight" data-testid="text-article-title">
              {article.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1" data-testid="text-last-modified">
                <Clock className="h-4 w-4" />
                <span>Last updated {formattedDate}</span>
              </div>
              <div className="flex items-center gap-1" data-testid="text-word-count">
                <FileText className="h-4 w-4" />
                <span>{article.wordCount.toLocaleString()} words</span>
              </div>
              <div className="flex items-center gap-1" data-testid="text-citations">
                <BookOpen className="h-4 w-4" />
                <span>{article.citationCount} citations</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {article.categories.map((category, idx) => (
                <Badge key={idx} variant="secondary" data-testid={`badge-category-${idx}`}>
                  {category}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveView('content')}
              className={`px-6 py-4 font-medium transition-colors border-b-2 ${
                activeView === 'content'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
              data-testid="tab-content"
            >
              Article Content
            </button>
            <button
              onClick={() => setActiveView('analysis')}
              className={`px-6 py-4 font-medium transition-colors border-b-2 ${
                activeView === 'analysis'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
              data-testid="tab-analysis"
            >
              AI Analysis
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {activeView === 'content' ? (
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-bold">Summary</h2>
              </CardHeader>
              <CardContent>
                <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-summary">
                  {article.summary}
                </p>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardContent className="pt-6">
                <div className="prose prose-lg max-w-none" data-testid="text-content">
                  <p className="whitespace-pre-wrap leading-relaxed">{article.content}</p>
                </div>
              </CardContent>
            </Card>

            {article.qualityScore && (
              <Card className="mt-6">
                <CardHeader>
                  <h3 className="text-xl font-semibold">Quality Score</h3>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold font-mono" data-testid="text-quality-score">
                      {article.qualityScore.toFixed(1)}/100
                    </div>
                    <div className="flex-1">
                      <div className="h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            article.qualityScore >= 80 ? 'bg-green-600' :
                            article.qualityScore >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${article.qualityScore}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold mb-4">AI Analysis Dashboard</h2>
              <p className="text-muted-foreground mb-8">
                Run comprehensive AI analysis on this article
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
                <Link href={`/analysis/${article.id}/fact-check`}>
                  <Card className="hover-elevate active-elevate-2 cursor-pointer h-full">
                    <CardContent className="pt-6 text-center">
                      <Shield className="h-12 w-12 mx-auto mb-3 text-blue-600" />
                      <h3 className="font-semibold mb-2">Fact-Checking</h3>
                      <p className="text-sm text-muted-foreground">
                        Verify claims with sources
                      </p>
                    </CardContent>
                  </Card>
                </Link>

                <Link href={`/analysis/${article.id}/controversy`}>
                  <Card className="hover-elevate active-elevate-2 cursor-pointer h-full">
                    <CardContent className="pt-6 text-center">
                      <AlertTriangle className="h-12 w-12 mx-auto mb-3 text-yellow-600" />
                      <h3 className="font-semibold mb-2">Controversy</h3>
                      <p className="text-sm text-muted-foreground">
                        Detect bias and disputes
                      </p>
                    </CardContent>
                  </Card>
                </Link>

                <Link href={`/analysis/${article.id}/quality`}>
                  <Card className="hover-elevate active-elevate-2 cursor-pointer h-full">
                    <CardContent className="pt-6 text-center">
                      <BarChart3 className="h-12 w-12 mx-auto mb-3 text-purple-600" />
                      <h3 className="font-semibold mb-2">Quality</h3>
                      <p className="text-sm text-muted-foreground">
                        Assess content quality
                      </p>
                    </CardContent>
                  </Card>
                </Link>

                <Link href={`/analysis/${article.id}/updates`}>
                  <Card className="hover-elevate active-elevate-2 cursor-pointer h-full">
                    <CardContent className="pt-6 text-center">
                      <TrendingUp className="h-12 w-12 mx-auto mb-3 text-green-600" />
                      <h3 className="font-semibold mb-2">Updates</h3>
                      <p className="text-sm text-muted-foreground">
                        Recent developments
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
