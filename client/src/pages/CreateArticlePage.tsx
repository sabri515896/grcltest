import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Plus, X, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { InsertArticle } from "@shared/schema";

export default function CreateArticlePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [categories, setCategories] = useState<string[]>([]);

  const createMutation = useMutation({
    mutationFn: async (article: InsertArticle) => {
      const res = await apiRequest('POST', '/api/articles', article);
      return await res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: "Article created",
        description: "Your article has been created successfully.",
      });
      setLocation(`/article/${data.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create article",
        variant: "destructive",
      });
    },
  });

  const handleAddCategory = () => {
    if (categoryInput.trim() && !categories.includes(categoryInput.trim())) {
      setCategories([...categories, categoryInput.trim()]);
      setCategoryInput("");
    }
  };

  const handleRemoveCategory = (category: string) => {
    setCategories(categories.filter(c => c !== category));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !summary.trim() || !content.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
    
    createMutation.mutate({
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
      categories,
      wordCount,
      citationCount: 0,
      isDisambiguation: false,
      infoboxType: null,
      lastModified: new Date(),
      qualityScore: 50,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Create New Article</h1>
          <p className="text-muted-foreground mt-2">
            Add a new article to the encyclopedia
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Article Details</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter article title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  data-testid="input-title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="summary">Summary *</Label>
                <Textarea
                  id="summary"
                  placeholder="Brief summary of the article (1-2 sentences)"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  required
                  data-testid="input-summary"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  placeholder="Full article content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={15}
                  required
                  data-testid="input-content"
                />
                <p className="text-sm text-muted-foreground">
                  Word count: {content.split(/\s+/).filter(w => w.length > 0).length}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="categories">Categories</Label>
                <div className="flex gap-2">
                  <Input
                    id="categories"
                    placeholder="Add a category"
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    data-testid="input-category"
                  />
                  <Button
                    type="button"
                    onClick={handleAddCategory}
                    variant="secondary"
                    data-testid="button-add-category"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {categories.map((category, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="gap-1"
                        data-testid={`badge-category-${idx}`}
                      >
                        {category}
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(category)}
                          className="hover-elevate rounded-full"
                          data-testid={`button-remove-category-${idx}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1"
              data-testid="button-submit"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Article'
              )}
            </Button>
            <Link href="/">
              <Button type="button" variant="outline" data-testid="button-cancel">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
