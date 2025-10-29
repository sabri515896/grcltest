import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiAnalyzer } from "./ai-analyzer";
import { wikipediaImporter } from "./wikipedia-importer";
import { insertArticleSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all articles
  app.get("/api/articles", async (_req, res) => {
    try {
      const articles = await storage.getArticles();
      res.json(articles);
    } catch (error) {
      console.error('Error fetching articles:', error);
      res.status(500).json({ error: 'Failed to fetch articles' });
    }
  });

  // Get single article
  app.get("/api/articles/:id", async (req, res) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) {
        return res.status(404).json({ error: 'Article not found' });
      }
      res.json(article);
    } catch (error) {
      console.error('Error fetching article:', error);
      res.status(500).json({ error: 'Failed to fetch article' });
    }
  });

  // Create article
  app.post("/api/articles", async (req, res) => {
    try {
      const validatedData = insertArticleSchema.parse(req.body);
      const article = await storage.createArticle(validatedData);
      res.status(201).json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation error', details: error.errors });
      }
      console.error('Error creating article:', error);
      res.status(500).json({ error: 'Failed to create article' });
    }
  });

  // Update article
  app.patch("/api/articles/:id", async (req, res) => {
    try {
      const validatedData = insertArticleSchema.partial().parse(req.body);
      const article = await storage.updateArticle(req.params.id, validatedData);
      if (!article) {
        return res.status(404).json({ error: 'Article not found' });
      }
      res.json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation error', details: error.errors });
      }
      console.error('Error updating article:', error);
      res.status(500).json({ error: 'Failed to update article' });
    }
  });

  // Delete article
  app.delete("/api/articles/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteArticle(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Article not found' });
      }
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting article:', error);
      res.status(500).json({ error: 'Failed to delete article' });
    }
  });

  // Get stats
  app.get("/api/stats", async (_req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Get analysis
  app.get("/api/analysis/:articleId/:type", async (req, res) => {
    try {
      const { articleId, type } = req.params;
      const analysis = await storage.getAnalysis(articleId, type);
      
      if (!analysis) {
        return res.status(404).json({ error: 'Analysis not found' });
      }
      
      res.json(analysis.result);
    } catch (error) {
      console.error('Error fetching analysis:', error);
      res.status(500).json({ error: 'Failed to fetch analysis' });
    }
  });

  // Run analysis
  app.post("/api/analysis/:articleId/:type", async (req, res) => {
    try {
      const { articleId, type } = req.params;
      
      // Validate analysis type
      const validTypes = ['fact-check', 'controversy', 'quality', 'updates'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ error: 'Invalid analysis type' });
      }

      // Get the article
      const article = await storage.getArticle(articleId);
      if (!article) {
        return res.status(404).json({ error: 'Article not found' });
      }

      // Run the appropriate analysis
      let result;
      switch (type) {
        case 'fact-check':
          result = await aiAnalyzer.analyzeFactCheck(article);
          break;
        case 'controversy':
          result = await aiAnalyzer.analyzeControversy(article);
          break;
        case 'quality':
          result = await aiAnalyzer.analyzeQuality(article);
          break;
        case 'updates':
          result = await aiAnalyzer.analyzeUpdates(article);
          break;
        default:
          return res.status(400).json({ error: 'Invalid analysis type' });
      }

      // Store the analysis
      const analysis = await storage.createAnalysis({
        articleId,
        analysisType: type,
        result: result as any,
      });

      res.status(201).json(result);
    } catch (error: any) {
      console.error('Error running analysis:', error);
      res.status(500).json({ 
        error: 'Failed to run analysis',
        message: error.message 
      });
    }
  });

  // Search Wikipedia articles
  app.get("/api/wikipedia/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!query) {
        return res.status(400).json({ error: 'Query parameter required' });
      }

      const results = await wikipediaImporter.searchArticles(query, limit);
      res.json(results);
    } catch (error: any) {
      console.error('Error searching Wikipedia:', error);
      res.status(500).json({ 
        error: 'Failed to search Wikipedia',
        message: error.message 
      });
    }
  });

  // Import Wikipedia article
  app.post("/api/wikipedia/import", async (req, res) => {
    try {
      const { title } = req.body;

      if (!title) {
        return res.status(400).json({ error: 'Article title required' });
      }

      // Check if article already exists
      const articles = await storage.getArticles();
      const existing = articles.find(a => a.title.toLowerCase() === title.toLowerCase());
      
      if (existing) {
        return res.status(409).json({ 
          error: 'Article already exists',
          articleId: existing.id 
        });
      }

      // Import from Wikipedia
      const articleData = await wikipediaImporter.importArticle(title);
      
      // Save to database
      const article = await storage.createArticle(articleData);
      
      res.status(201).json(article);
    } catch (error: any) {
      console.error('Error importing Wikipedia article:', error);
      res.status(500).json({ 
        error: 'Failed to import article',
        message: error.message 
      });
    }
  });

  // Bulk import Wikipedia articles
  app.post("/api/wikipedia/bulk-import", async (req, res) => {
    try {
      const { titles } = req.body;

      if (!titles || !Array.isArray(titles) || titles.length === 0) {
        return res.status(400).json({ error: 'Array of article titles required' });
      }

      // Get existing articles to check for duplicates
      const articles = await storage.getArticles();
      const existingTitles = articles.map(a => a.title);

      // Bulk import from Wikipedia
      const results = await wikipediaImporter.bulkImportArticles(titles, existingTitles);

      // Save all successful imports to database
      const savedArticles: any[] = [];
      for (const success of results.successful) {
        try {
          const article = await storage.createArticle(success.data);
          savedArticles.push(article);
        } catch (error: any) {
          console.error(`Error saving article "${success.title}":`, error);
          // Move from successful to failed
          results.failed.push({
            title: success.title,
            error: 'Failed to save to database'
          });
        }
      }

      // Update successful count to only include saved articles
      results.successful = results.successful.filter(s => 
        savedArticles.some(a => a.title === s.title)
      );

      res.status(200).json({
        ...results,
        savedCount: savedArticles.length,
        articles: savedArticles
      });
    } catch (error: any) {
      console.error('Error bulk importing Wikipedia articles:', error);
      res.status(500).json({ 
        error: 'Failed to bulk import articles',
        message: error.message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
