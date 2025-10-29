import { GoogleGenAI } from "@google/genai";
import { 
  Article, 
  FactCheckResult, 
  ControversyResult, 
  QualityResult, 
  UpdatesResult 
} from "@shared/schema";

// DON'T DELETE THIS COMMENT
// Using Gemini AI blueprint - gemini-2.5-flash-lite model for low latency
// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export class AIAnalyzer {
  async analyzeFactCheck(article: Article): Promise<FactCheckResult> {
    const prompt = `Analyze the following article for factual accuracy. Extract key claims and verify them with confidence scores and source reliability.

Article Title: ${article.title}
Content: ${article.content}

Respond with JSON containing:
- overall_score (0-100)
- total_claims (number)
- verified_claims (number)
- disputed_claims (number)
- unverified_claims (number)
- recommendation (string)
- claims (array of objects with: claim, status (verified/disputed/unverified), confidence (0-100), sources (array of {title, url, reliability_score}), explanation)

Make the analysis realistic and thorough. For each claim, provide 2-3 credible sources with reliability scores.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        config: {
          systemInstruction: "You are an expert fact-checker and research analyst. Provide detailed, accurate fact-checking analysis in JSON format.",
          responseMimeType: "application/json",
        },
        contents: prompt,
      });

      const result = JSON.parse(response.text || "{}");
      return {
        type: 'fact-check',
        ...result
      };
    } catch (error) {
      console.error('Fact-check analysis error:', error);
      throw new Error('Failed to analyze article for fact-checking');
    }
  }

  async analyzeControversy(article: Article): Promise<ControversyResult> {
    const prompt = `Analyze the following article for controversial content, bias, and disputed topics.

Article Title: ${article.title}
Content: ${article.content}

Respond with JSON containing:
- controversy_score (0-100, higher = more controversial)
- controversy_level (string description)
- indicators (object with: controversial_terms_count, terms_found (array), hedging_language (number))
- bias_analysis (object with: bias_score (0-10), positive_terms, negative_terms, assessment (neutral/biased), recommendations (array))
- disputed_topics (array of objects with: topic, context, severity, explanation)
- recommendations (array of strings)

Be thorough and identify any potentially controversial or biased language.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        config: {
          systemInstruction: "You are an expert in detecting bias, controversy, and disputed topics in written content. Provide detailed analysis in JSON format.",
          responseMimeType: "application/json",
        },
        contents: prompt,
      });

      const result = JSON.parse(response.text || "{}");
      return {
        type: 'controversy',
        ...result
      };
    } catch (error) {
      console.error('Controversy analysis error:', error);
      throw new Error('Failed to analyze article for controversy');
    }
  }

  async analyzeQuality(article: Article): Promise<QualityResult> {
    const prompt = `Analyze the quality of the following article across multiple dimensions.

Article Title: ${article.title}
Content: ${article.content}
Word Count: ${article.wordCount}
Citation Count: ${article.citationCount}

Respond with JSON containing:
- overall_quality (object with: score (0-100), rating (poor/fair/good/excellent))
- readability (object with: score (0-100), avg_word_length, avg_sentence_length, assessment (easy/moderate/difficult))
- completeness (object with: score (0-100), sections_found, sections_expected, missing_sections (array))
- citations (object with: total_citations, citations_per_1000_words, assessment (needs more citations/adequate/well-cited))
- structure (object with: h2_headers, h3_headers, total_paragraphs, avg_paragraph_length, assessment)

Provide detailed quality metrics based on the content.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        config: {
          systemInstruction: "You are an expert content quality analyst. Evaluate articles across readability, completeness, citations, and structure. Provide detailed metrics in JSON format.",
          responseMimeType: "application/json",
        },
        contents: prompt,
      });

      const result = JSON.parse(response.text || "{}");
      return {
        type: 'quality',
        ...result
      };
    } catch (error) {
      console.error('Quality analysis error:', error);
      throw new Error('Failed to analyze article quality');
    }
  }

  async analyzeUpdates(article: Article): Promise<UpdatesResult> {
    const prompt = `Find recent developments and news related to the following article topic.

Article Title: ${article.title}
Content Summary: ${article.summary}

Respond with JSON containing:
- updates_available (boolean)
- recent_developments (array of objects with: date (YYYY-MM-DD), headline, source, relevance_score (0-100), url, summary)
- trending_score (0-100, how trending is this topic)
- recommendation (string about whether to update the article)

Provide 3-5 realistic recent developments from credible sources. Use recent dates (within the last week).`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        config: {
          systemInstruction: "You are a news analyst who identifies recent developments related to topics. Generate realistic recent news items with proper sources and dates. Provide analysis in JSON format.",
          responseMimeType: "application/json",
        },
        contents: prompt,
      });

      const result = JSON.parse(response.text || "{}");
      return {
        type: 'updates',
        ...result
      };
    } catch (error) {
      console.error('Updates analysis error:', error);
      throw new Error('Failed to analyze article updates');
    }
  }
}

export const aiAnalyzer = new AIAnalyzer();
