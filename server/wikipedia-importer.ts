import { GoogleGenAI } from "@google/genai";
import { InsertArticle } from "@shared/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface WikipediaSearchResult {
  title: string;
  description: string;
  thumbnail?: string;
  pageid: number;
}

interface WikipediaArticle {
  title: string;
  content: string;
  summary: string;
  categories: string[];
  wordCount: number;
  citationCount: number;
  lastModified: Date;
  thumbnail?: string;
}

export class WikipediaImporter {
  private readonly BASE_URL = "https://en.wikipedia.org";
  private readonly API_BASE = `${this.BASE_URL}/api/rest_v1`;
  private readonly ACTION_API = `${this.BASE_URL}/w/api.php`;

  async searchArticles(query: string, limit: number = 10): Promise<WikipediaSearchResult[]> {
    const url = `${this.ACTION_API}?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=${limit}&format=json&origin=*`;

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Grokopedia/1.0 (Educational Encyclopedia)',
        },
      });

      if (!response.ok) {
        throw new Error(`Wikipedia API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return data.query.search.map((result: any) => ({
        title: result.title,
        description: this.stripHtmlTags(result.snippet),
        pageid: result.pageid,
      }));
    } catch (error) {
      console.error('Error searching Wikipedia:', error);
      throw new Error('Failed to search Wikipedia articles');
    }
  }

  async fetchArticle(title: string): Promise<WikipediaArticle> {
    try {
      // Fetch article summary
      const summaryUrl = `${this.API_BASE}/page/summary/${encodeURIComponent(title)}`;
      const summaryResponse = await fetch(summaryUrl, {
        headers: {
          'User-Agent': 'Grokopedia/1.0 (Educational Encyclopedia)',
        },
      });

      if (!summaryResponse.ok) {
        throw new Error(`Failed to fetch article summary: ${summaryResponse.statusText}`);
      }

      const summaryData = await summaryResponse.json();

      // Fetch full HTML content
      const htmlUrl = `${this.BASE_URL}/w/rest.php/v1/page/${encodeURIComponent(title)}/html`;
      const htmlResponse = await fetch(htmlUrl, {
        headers: {
          'User-Agent': 'Grokopedia/1.0 (Educational Encyclopedia)',
        },
      });

      if (!htmlResponse.ok) {
        throw new Error(`Failed to fetch article content: ${htmlResponse.statusText}`);
      }

      const htmlContent = await htmlResponse.text();

      // Fetch categories
      const categories = await this.fetchCategories(title);

      // Clean and extract content
      const cleanContent = this.cleanHtmlContent(htmlContent);
      const wordCount = this.countWords(cleanContent);
      const citationCount = this.countCitations(htmlContent);

      return {
        title: summaryData.title,
        content: cleanContent,
        summary: summaryData.extract || '',
        categories: categories.slice(0, 5), // Top 5 categories
        wordCount,
        citationCount,
        lastModified: new Date(summaryData.timestamp || Date.now()),
        thumbnail: summaryData.thumbnail?.source,
      };
    } catch (error) {
      console.error(`Error fetching Wikipedia article "${title}":`, error);
      throw new Error(`Failed to import article: ${title}`);
    }
  }

  private async fetchCategories(title: string): Promise<string[]> {
    const url = `${this.ACTION_API}?action=query&titles=${encodeURIComponent(title)}&prop=categories&cllimit=10&format=json&origin=*`;

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Grokopedia/1.0 (Educational Encyclopedia)',
        },
      });

      const data = await response.json();
      const pages = data.query.pages;
      const pageId = Object.keys(pages)[0];
      const categories = pages[pageId].categories || [];

      return categories
        .map((cat: any) => cat.title.replace('Category:', ''))
        .filter((cat: string) => !cat.includes('Articles') && !cat.includes('Pages'));
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  private cleanHtmlContent(html: string): string {
    // Remove script and style tags
    let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');

    // Remove reference tags
    text = text.replace(/<sup[^>]*class="reference"[^>]*>[\s\S]*?<\/sup>/gi, '');

    // Remove infoboxes and other metadata tables
    text = text.replace(/<table[^>]*class="[^"]*infobox[^"]*"[^>]*>[\s\S]*?<\/table>/gi, '');

    // Remove navigation boxes
    text = text.replace(/<div[^>]*class="[^"]*navbox[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '');

    // Remove citation needed tags
    text = text.replace(/\[citation needed\]/gi, '');

    // Convert headers
    text = text.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n\n# $1\n\n');
    text = text.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n\n## $1\n\n');
    text = text.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n\n### $1\n\n');

    // Convert paragraphs
    text = text.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');

    // Convert lists
    text = text.replace(/<li[^>]*>(.*?)<\/li>/gi, '• $1\n');

    // Remove all remaining HTML tags
    text = this.stripHtmlTags(text);

    // Clean up whitespace
    text = text.replace(/\n{3,}/g, '\n\n');
    text = text.trim();

    return text;
  }

  private stripHtmlTags(html: string): string {
    return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  }

  private countWords(text: string): number {
    return text.split(/\s+/).filter(word => word.length > 0).length;
  }

  private countCitations(html: string): number {
    const citationMatches = html.match(/<sup[^>]*class="reference"[^>]*>/g);
    return citationMatches ? citationMatches.length : 0;
  }

  private calculateQualityScore(article: WikipediaArticle): number {
    let score = 50; // Base score

    // Add points for citations
    score += Math.min(article.citationCount * 2, 20);

    // Add points for word count
    if (article.wordCount > 500) score += 10;
    if (article.wordCount > 1500) score += 10;

    // Add points for categories
    score += Math.min(article.categories.length * 2, 10);

    return Math.min(score, 100);
  }

  async prepareForImport(wikiArticle: WikipediaArticle): Promise<InsertArticle> {
    // Generate enhanced summary using Gemini if the Wikipedia summary is short
    let summary = wikiArticle.summary;
    if (summary.length < 100 && wikiArticle.content.length > 200) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash-lite",
          config: {
            systemInstruction: "You are an expert at writing concise, informative article summaries. Create a 2-3 sentence summary that captures the key points.",
          },
          contents: `Summarize this article in 2-3 sentences:\n\nTitle: ${wikiArticle.title}\n\n${wikiArticle.content.substring(0, 1000)}`,
        });
        summary = response.text || wikiArticle.summary;
      } catch (error) {
        console.error('Error generating summary:', error);
        // Use Wikipedia summary as fallback
      }
    }

    const qualityScore = this.calculateQualityScore(wikiArticle);

    return {
      title: wikiArticle.title,
      content: wikiArticle.content,
      summary: summary.substring(0, 500), // Limit summary length
      categories: wikiArticle.categories,
      wordCount: wikiArticle.wordCount,
      citationCount: wikiArticle.citationCount,
      isDisambiguation: wikiArticle.title.toLowerCase().includes('disambiguation'),
      infoboxType: null,
      qualityScore,
    };
  }

  async importArticle(title: string): Promise<InsertArticle> {
    const wikiArticle = await this.fetchArticle(title);
    return this.prepareForImport(wikiArticle);
  }

  async bulkImportArticles(
    titles: string[], 
    existingTitles: string[] = [],
    concurrency: number = 3
  ): Promise<BulkImportResult> {
    const results: BulkImportResult = {
      successful: [],
      failed: [],
      skipped: [],
      total: titles.length,
    };

    // Filter out duplicates and existing articles
    const uniqueTitles = Array.from(new Set(titles));
    const titlesToImport: string[] = [];
    
    for (const title of uniqueTitles) {
      const titleLower = title.toLowerCase().trim();
      if (!titleLower) continue;
      
      if (existingTitles.some(existing => existing.toLowerCase() === titleLower)) {
        results.skipped.push({
          title,
          reason: 'Already exists in encyclopedia'
        });
      } else {
        titlesToImport.push(title);
      }
    }

    // Process articles in batches with concurrency limit
    const processArticle = async (title: string): Promise<void> => {
      try {
        const articleData = await this.importArticle(title);
        results.successful.push({
          title,
          data: articleData
        });
      } catch (error: any) {
        results.failed.push({
          title,
          error: error.message || 'Unknown error'
        });
      }
    };

    // Process with concurrency limit
    for (let i = 0; i < titlesToImport.length; i += concurrency) {
      const batch = titlesToImport.slice(i, i + concurrency);
      await Promise.all(batch.map(processArticle));
      
      // Small delay between batches to be nice to Wikipedia's API
      if (i + concurrency < titlesToImport.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return results;
  }
}

export interface BulkImportResult {
  successful: Array<{ title: string; data: InsertArticle }>;
  failed: Array<{ title: string; error: string }>;
  skipped: Array<{ title: string; reason: string }>;
  total: number;
}

export const wikipediaImporter = new WikipediaImporter();
