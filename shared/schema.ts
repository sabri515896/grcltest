import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Articles table
export const articles = pgTable("articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary").notNull(),
  categories: text("categories").array().default(sql`'{}'::text[]`),
  wordCount: integer("word_count").notNull().default(0),
  citationCount: integer("citation_count").notNull().default(0),
  isDisambiguation: boolean("is_disambiguation").notNull().default(false),
  infoboxType: text("infobox_type"),
  lastModified: timestamp("last_modified").notNull().defaultNow(),
  qualityScore: real("quality_score").notNull().default(50),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Analysis results table
export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  articleId: varchar("article_id").notNull().references(() => articles.id, { onDelete: 'cascade' }),
  analysisType: text("analysis_type").notNull(), // 'fact-check', 'controversy', 'quality', 'updates'
  result: jsonb("result").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
  createdAt: true,
  lastModified: true,
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  createdAt: true,
});

// Select types
export type Article = typeof articles.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;

// Analysis result types
export interface FactCheckResult {
  type: 'fact-check';
  overall_score: number;
  total_claims: number;
  verified_claims: number;
  disputed_claims: number;
  unverified_claims: number;
  recommendation: string;
  claims: Claim[];
}

export interface Claim {
  claim: string;
  status: 'verified' | 'disputed' | 'unverified';
  confidence: number;
  sources: Source[];
  explanation: string;
}

export interface Source {
  title: string;
  url: string;
  reliability_score: number;
}

export interface ControversyResult {
  type: 'controversy';
  controversy_score: number;
  controversy_level: string;
  indicators: {
    controversial_terms_count: number;
    terms_found: string[];
    hedging_language: number;
  };
  bias_analysis: {
    bias_score: number;
    positive_terms: number;
    negative_terms: number;
    assessment: string;
    recommendations: string[];
  };
  disputed_topics: DisputedTopic[];
  recommendations: string[];
}

export interface DisputedTopic {
  topic: string;
  context: string;
  severity: string;
  explanation: string;
}

export interface QualityResult {
  type: 'quality';
  overall_quality: {
    score: number;
    rating: string;
  };
  readability: {
    score: number;
    avg_word_length: number;
    avg_sentence_length: number;
    assessment: string;
  };
  completeness: {
    score: number;
    sections_found: number;
    sections_expected: number;
    missing_sections: string[];
  };
  citations: {
    total_citations: number;
    citations_per_1000_words: number;
    assessment: string;
  };
  structure: {
    h2_headers: number;
    h3_headers: number;
    total_paragraphs: number;
    avg_paragraph_length: number;
    assessment: string;
  };
}

export interface UpdatesResult {
  type: 'updates';
  updates_available: boolean;
  recent_developments: RecentDevelopment[];
  trending_score: number;
  recommendation: string;
}

export interface RecentDevelopment {
  date: string;
  headline: string;
  source: string;
  relevance_score: number;
  url: string;
  summary: string;
}
