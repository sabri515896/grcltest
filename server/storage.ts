import { type Article, type InsertArticle, type Analysis, type InsertAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Articles
  getArticles(): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article | undefined>;
  deleteArticle(id: string): Promise<boolean>;
  
  // Analyses
  getAnalyses(articleId: string): Promise<Analysis[]>;
  getAnalysis(articleId: string, type: string): Promise<Analysis | undefined>;
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  
  // Stats
  getStats(): Promise<{ totalArticles: number; totalAnalyses: number; avgQuality: number }>;
}

export class MemStorage implements IStorage {
  private articles: Map<string, Article>;
  private analyses: Map<string, Analysis>;

  constructor() {
    this.articles = new Map();
    this.analyses = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed with sample articles
    const sampleArticles: InsertArticle[] = [
      {
        title: "Artificial Intelligence",
        summary: "Artificial intelligence (AI) is the simulation of human intelligence processes by machines, especially computer systems.",
        content: `Artificial intelligence (AI) is the simulation of human intelligence processes by machines, especially computer systems. The field was founded at Dartmouth College in 1956 during a summer research project. Some researchers claim AI will revolutionize all industries in the coming decades. Critics argue that AI poses significant risks to employment and privacy. Deep learning has shown remarkable results in recent years, particularly in image recognition and natural language processing.

Key applications of AI include expert systems, natural language processing, speech recognition, and machine vision. Machine learning, a subset of AI, enables systems to learn and improve from experience without being explicitly programmed. Neural networks, inspired by biological neural networks, form the backbone of deep learning systems.

The future of AI holds both promise and challenges. While AI systems continue to advance in capability, concerns about ethics, bias, and safety remain paramount in the field.`,
        categories: ["Technology", "Computer Science", "Machine Learning"],
        wordCount: 158,
        citationCount: 12,
        isDisambiguation: false,
        infoboxType: "Technology",
        qualityScore: 85,
      },
      {
        title: "Climate Change",
        summary: "Climate change refers to long-term shifts in temperatures and weather patterns, primarily caused by human activities.",
        content: `Climate change refers to long-term shifts in temperatures and weather patterns. These shifts may be natural, but since the 1800s, human activities have been the main driver of climate change, primarily due to the burning of fossil fuels like coal, oil, and gas.

Burning fossil fuels generates greenhouse gas emissions that act like a blanket wrapped around the Earth, trapping the sun's heat and raising temperatures. The main greenhouse gases include carbon dioxide and methane. These come from using gasoline for driving a car or coal for heating a building.

The consequences of climate change include intense droughts, water scarcity, severe fires, rising sea levels, flooding, melting polar ice, catastrophic storms, and declining biodiversity. Scientists agree that limiting global temperature rise to 1.5°C would help avoid the worst climate impacts.`,
        categories: ["Environment", "Science", "Global Issues"],
        wordCount: 135,
        citationCount: 8,
        isDisambiguation: false,
        infoboxType: null,
        qualityScore: 78,
      },
      {
        title: "Quantum Computing",
        summary: "Quantum computing harnesses quantum mechanical phenomena to process information in fundamentally new ways.",
        content: `Quantum computing is a type of computation that harnesses the collective properties of quantum states, such as superposition, interference, and entanglement, to perform calculations. Unlike classical computers that use bits (0 or 1), quantum computers use quantum bits or qubits.

Qubits can exist in multiple states simultaneously through superposition, allowing quantum computers to process vast amounts of possibilities at once. This makes them particularly suited for certain types of problems, such as cryptography, drug discovery, and optimization problems.

Major technology companies and research institutions are racing to build practical quantum computers. Current challenges include maintaining quantum coherence, error correction, and scaling up the number of qubits. Despite these obstacles, quantum computing represents a paradigm shift in computational capability.`,
        categories: ["Physics", "Computing", "Technology"],
        wordCount: 128,
        citationCount: 15,
        isDisambiguation: false,
        infoboxType: "Technology",
        qualityScore: 82,
      }
    ];

    sampleArticles.forEach(article => {
      const id = randomUUID();
      this.articles.set(id, {
        ...article,
        id,
        categories: article.categories ?? [],
        wordCount: article.wordCount ?? 0,
        citationCount: article.citationCount ?? 0,
        isDisambiguation: article.isDisambiguation ?? false,
        infoboxType: article.infoboxType ?? null,
        qualityScore: article.qualityScore ?? 50,
        createdAt: new Date(),
        lastModified: new Date()
      });
    });
  }

  async getArticles(): Promise<Article[]> {
    return Array.from(this.articles.values()).sort((a, b) => 
      new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
    );
  }

  async getArticle(id: string): Promise<Article | undefined> {
    return this.articles.get(id);
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const id = randomUUID();
    const article: Article = { 
      ...insertArticle,
      id,
      categories: insertArticle.categories ?? [],
      wordCount: insertArticle.wordCount ?? 0,
      citationCount: insertArticle.citationCount ?? 0,
      isDisambiguation: insertArticle.isDisambiguation ?? false,
      infoboxType: insertArticle.infoboxType ?? null,
      qualityScore: insertArticle.qualityScore ?? 50,
      createdAt: new Date(),
      lastModified: new Date()
    };
    this.articles.set(id, article);
    return article;
  }

  async updateArticle(id: string, updates: Partial<InsertArticle>): Promise<Article | undefined> {
    const article = this.articles.get(id);
    if (!article) return undefined;
    
    const updated = { ...article, ...updates };
    this.articles.set(id, updated);
    return updated;
  }

  async deleteArticle(id: string): Promise<boolean> {
    return this.articles.delete(id);
  }

  async getAnalyses(articleId: string): Promise<Analysis[]> {
    return Array.from(this.analyses.values()).filter(a => a.articleId === articleId);
  }

  async getAnalysis(articleId: string, type: string): Promise<Analysis | undefined> {
    return Array.from(this.analyses.values()).find(
      a => a.articleId === articleId && a.analysisType === type
    );
  }

  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = randomUUID();
    const analysis: Analysis = {
      ...insertAnalysis,
      id,
      createdAt: new Date()
    };
    this.analyses.set(id, analysis);
    return analysis;
  }

  async getStats(): Promise<{ totalArticles: number; totalAnalyses: number; avgQuality: number }> {
    const articles = Array.from(this.articles.values());
    const totalArticles = articles.length;
    const totalAnalyses = this.analyses.size;
    const avgQuality = articles.length > 0
      ? articles.reduce((sum, a) => sum + a.qualityScore, 0) / articles.length
      : 0;
    
    return { totalArticles, totalAnalyses, avgQuality };
  }
}

export const storage = new MemStorage();
