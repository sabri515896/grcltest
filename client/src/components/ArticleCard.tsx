import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, FileText, BookOpen } from "lucide-react";
import { Article } from "@shared/schema";
import { Link } from "wouter";

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const formattedDate = new Date(article.lastModified).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <Link href={`/article/${article.id}`}>
      <Card className="hover-elevate active-elevate-2 cursor-pointer transition-all h-full">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg leading-tight line-clamp-2" data-testid={`text-article-title-${article.id}`}>
              {article.title}
            </h3>
            {article.qualityScore >= 80 && (
              <Badge variant="default" className="shrink-0" data-testid={`badge-quality-${article.id}`}>
                High Quality
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground line-clamp-3" data-testid={`text-summary-${article.id}`}>
            {article.summary}
          </p>
          
          <div className="flex flex-wrap gap-2">
            {article.categories?.slice(0, 3).map((category, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs" data-testid={`badge-category-${article.id}-${idx}`}>
                {category}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1" data-testid={`text-wordcount-${article.id}`}>
              <FileText className="h-3 w-3" />
              <span>{article.wordCount.toLocaleString()} words</span>
            </div>
            <div className="flex items-center gap-1" data-testid={`text-citations-${article.id}`}>
              <BookOpen className="h-3 w-3" />
              <span>{article.citationCount} citations</span>
            </div>
            <div className="flex items-center gap-1" data-testid={`text-date-${article.id}`}>
              <Clock className="h-3 w-3" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
