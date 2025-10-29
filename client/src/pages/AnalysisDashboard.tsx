import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Article, FactCheckResult, ControversyResult, QualityResult, UpdatesResult } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Shield, AlertTriangle, BarChart3, TrendingUp, Loader2 } from "lucide-react";
import { ClaimCard } from "@/components/ClaimCard";
import { ScoreCircle } from "@/components/ScoreCircle";
import { StatCard } from "@/components/StatCard";
import { ProgressBar } from "@/components/ProgressBar";
import { UpdateCard } from "@/components/UpdateCard";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type AnalysisType = 'fact-check' | 'controversy' | 'quality' | 'updates';

export default function AnalysisDashboard() {
  const { toast } = useToast();
  const [, params] = useRoute("/analysis/:articleId/:type");
  const articleId = params?.articleId;
  const analysisType = params?.type as AnalysisType;

  const { data: article } = useQuery<Article>({
    queryKey: [`/api/articles/${articleId}`],
    enabled: !!articleId,
  });

  const { data: analysisData, isLoading: isLoadingAnalysis } = useQuery({
    queryKey: [`/api/analysis/${articleId}/${analysisType}`],
    enabled: !!articleId && !!analysisType,
  });

  const runAnalysisMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/analysis/${articleId}/${analysisType}`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/analysis/${articleId}/${analysisType}`] });
      toast({
        title: "Analysis complete",
        description: "AI analysis has finished successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis failed",
        description: error.message || "Failed to run analysis. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRunAnalysis = () => {
    runAnalysisMutation.mutate();
  };

  const isAnalyzing = runAnalysisMutation.isPending;
  const result = analysisData as FactCheckResult | ControversyResult | QualityResult | UpdatesResult | undefined;

  const getTabIcon = (type: string) => {
    switch (type) {
      case 'fact-check': return Shield;
      case 'controversy': return AlertTriangle;
      case 'quality': return BarChart3;
      case 'updates': return TrendingUp;
      default: return Shield;
    }
  };

  const getTabLabel = (type: string) => {
    switch (type) {
      case 'fact-check': return 'Fact-Checking';
      case 'controversy': return 'Controversy Detection';
      case 'quality': return 'Quality Analysis';
      case 'updates': return 'Real-Time Updates';
      default: return type;
    }
  };

  const tabs: AnalysisType[] = ['fact-check', 'controversy', 'quality', 'updates'];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Link href={`/article/${articleId}`}>
            <Button variant="ghost" className="mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Article
            </Button>
          </Link>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold" data-testid="text-page-title">
              AI Analysis Dashboard
            </h1>
            {article && (
              <p className="text-muted-foreground" data-testid="text-article-title">
                Analyzing: {article.title}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Analysis Type Tabs */}
      <div className="border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = getTabIcon(tab);
              return (
                <Link key={tab} href={`/analysis/${articleId}/${tab}`}>
                  <button
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap border-b-2 ${
                      analysisType === tab
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                    data-testid={`tab-${tab}`}
                  >
                    <Icon className="h-5 w-5" />
                    {getTabLabel(tab)}
                  </button>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {!result && !isLoadingAnalysis ? (
          <div className="text-center py-24">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
              {(() => {
                const Icon = getTabIcon(analysisType);
                return <Icon className="h-10 w-10 text-primary" />;
              })()}
            </div>
            <h2 className="text-2xl font-bold mb-3">{getTabLabel(analysisType)}</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              {analysisType === 'fact-check' && 'Verify claims with multi-source fact-checking powered by AI'}
              {analysisType === 'controversy' && 'Detect biased language and disputed topics in the content'}
              {analysisType === 'quality' && 'Assess readability, completeness, and overall content quality'}
              {analysisType === 'updates' && 'Check for recent developments and trending information'}
            </p>
            <Button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              size="lg"
              data-testid="button-run-analysis"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Run Analysis'
              )}
            </Button>
          </div>
        ) : isLoadingAnalysis || isAnalyzing ? (
          <div className="text-center py-24">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-semibold mb-2">Analyzing content...</h3>
            <p className="text-muted-foreground">This may take a few moments</p>
          </div>
        ) : result && result.type === 'fact-check' ? (
          <FactCheckView result={result as FactCheckResult} />
        ) : result && result.type === 'controversy' ? (
          <ControversyView result={result as ControversyResult} />
        ) : result && result.type === 'quality' ? (
          <QualityView result={result as QualityResult} />
        ) : result && result.type === 'updates' ? (
          <UpdatesView result={result as UpdatesResult} />
        ) : null}
      </div>
    </div>
  );
}

function FactCheckView({ result }: { result: FactCheckResult }) {
  return (
    <div className="space-y-8">
      {/* Overall Score */}
      <Card>
        <CardContent className="pt-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <ScoreCircle score={result.overall_score} />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-bold mb-2" data-testid="text-recommendation">
                {result.recommendation}
              </h3>
              <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm">
                <div>
                  <span className="text-muted-foreground">Total Claims: </span>
                  <span className="font-semibold" data-testid="text-total-claims">{result.total_claims}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Verified: </span>
                  <span className="font-semibold text-green-600" data-testid="text-verified-claims">{result.verified_claims}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Disputed: </span>
                  <span className="font-semibold text-red-600" data-testid="text-disputed-claims">{result.disputed_claims}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Unverified: </span>
                  <span className="font-semibold text-yellow-600" data-testid="text-unverified-claims">{result.unverified_claims}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Claims */}
      <div>
        <h3 className="text-xl font-bold mb-4">Detailed Claim Analysis</h3>
        <div className="space-y-4">
          {result.claims.map((claim, index) => (
            <ClaimCard key={index} claim={claim} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ControversyView({ result }: { result: ControversyResult }) {
  return (
    <div className="space-y-8">
      {/* Overall Score */}
      <Card>
        <CardContent className="pt-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <ScoreCircle score={result.controversy_score} />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-bold mb-2" data-testid="text-controversy-level">
                {result.controversy_level}
              </h3>
              <p className="text-muted-foreground">
                Lower scores indicate less controversial content
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Controversy Indicators</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="text-sm text-muted-foreground">Controversial Terms: </span>
              <span className="font-semibold" data-testid="text-controversial-terms">{result.indicators.controversial_terms_count}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Hedging Language: </span>
              <span className="font-semibold" data-testid="text-hedging-language">{result.indicators.hedging_language}</span>
            </div>
            {result.indicators.terms_found.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Terms Found:</p>
                <div className="flex flex-wrap gap-2">
                  {result.indicators.terms_found.map((term, idx) => (
                    <Badge key={idx} variant="secondary" data-testid={`badge-term-${idx}`}>
                      {term}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Bias Analysis</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="text-sm text-muted-foreground">Bias Score: </span>
              <span className="font-semibold" data-testid="text-bias-score">{result.bias_analysis.bias_score}/10</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Assessment: </span>
              <Badge variant="outline" data-testid="badge-assessment">
                {result.bias_analysis.assessment}
              </Badge>
            </div>
            <div className="flex gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Positive: </span>
                <span className="font-semibold text-green-600" data-testid="text-positive-terms">
                  {result.bias_analysis.positive_terms}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Negative: </span>
                <span className="font-semibold text-red-600" data-testid="text-negative-terms">
                  {result.bias_analysis.negative_terms}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disputed Topics */}
      {result.disputed_topics.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-4">Disputed Topics</h3>
          <div className="space-y-4">
            {result.disputed_topics.map((topic, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-lg" data-testid={`text-topic-${index}`}>
                        {topic.topic}
                      </h4>
                      <Badge variant="secondary" data-testid={`badge-severity-${index}`}>
                        {topic.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground italic" data-testid={`text-context-${index}`}>
                      "{topic.context}"
                    </p>
                    <p className="text-sm" data-testid={`text-explanation-${index}`}>
                      {topic.explanation}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Recommendations</h3>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2" data-testid={`text-recommendation-${idx}`}>
                  <span className="text-primary mt-1">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function QualityView({ result }: { result: QualityResult }) {
  return (
    <div className="space-y-8">
      {/* Overall Quality */}
      <Card>
        <CardContent className="pt-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <ScoreCircle score={result.overall_quality.score} />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-bold mb-2" data-testid="text-quality-rating">
                {result.overall_quality.rating.charAt(0).toUpperCase() + result.overall_quality.rating.slice(1)} Quality
              </h3>
              <p className="text-muted-foreground">
                Overall content quality assessment
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quality Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Readability</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <ProgressBar
              label="Readability Score"
              value={result.readability.score}
            />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Avg Word Length</p>
                <p className="font-mono font-semibold" data-testid="text-avg-word-length">
                  {result.readability.avg_word_length.toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Avg Sentence Length</p>
                <p className="font-mono font-semibold" data-testid="text-avg-sentence-length">
                  {result.readability.avg_sentence_length.toFixed(1)}
                </p>
              </div>
            </div>
            <Badge variant="outline" data-testid="badge-readability-assessment">
              {result.readability.assessment}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Completeness</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <ProgressBar
              label="Completeness Score"
              value={result.completeness.score}
            />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Sections Found</p>
                <p className="font-mono font-semibold" data-testid="text-sections-found">
                  {result.completeness.sections_found}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Sections Expected</p>
                <p className="font-mono font-semibold" data-testid="text-sections-expected">
                  {result.completeness.sections_expected}
                </p>
              </div>
            </div>
            {result.completeness.missing_sections.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Missing Sections:</p>
                <div className="flex flex-wrap gap-2">
                  {result.completeness.missing_sections.map((section, idx) => (
                    <Badge key={idx} variant="secondary" data-testid={`badge-missing-section-${idx}`}>
                      {section}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Citations</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-muted-foreground text-sm">Total Citations</p>
                <p className="text-2xl font-bold font-mono" data-testid="text-total-citations">
                  {result.citations.total_citations}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Per 1000 Words</p>
                <p className="text-2xl font-bold font-mono" data-testid="text-citations-per-1000">
                  {result.citations.citations_per_1000_words.toFixed(1)}
                </p>
              </div>
            </div>
            <Badge variant="outline" data-testid="badge-citations-assessment">
              {result.citations.assessment}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Structure</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">H2 Headers</p>
                <p className="font-mono font-semibold" data-testid="text-h2-headers">
                  {result.structure.h2_headers}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">H3 Headers</p>
                <p className="font-mono font-semibold" data-testid="text-h3-headers">
                  {result.structure.h3_headers}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Paragraphs</p>
                <p className="font-mono font-semibold" data-testid="text-total-paragraphs">
                  {result.structure.total_paragraphs}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Avg Paragraph Length</p>
                <p className="font-mono font-semibold" data-testid="text-avg-paragraph-length">
                  {result.structure.avg_paragraph_length}
                </p>
              </div>
            </div>
            <Badge variant="outline" data-testid="badge-structure-assessment">
              {result.structure.assessment}
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function UpdatesView({ result }: { result: UpdatesResult }) {
  return (
    <div className="space-y-8">
      {/* Overview */}
      <Card>
        <CardContent className="pt-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <ScoreCircle score={result.trending_score} />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-bold mb-2" data-testid="text-recommendation">
                {result.recommendation}
              </h3>
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <Badge
                  variant={result.updates_available ? 'default' : 'secondary'}
                  data-testid="badge-updates-status"
                >
                  {result.updates_available ? 'Updates Available' : 'No Updates'}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {result.recent_developments.length} recent development{result.recent_developments.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Developments */}
      {result.recent_developments.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-4">Recent Developments</h3>
          <div className="space-y-4">
            {result.recent_developments.map((update, index) => (
              <UpdateCard key={index} update={update} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
