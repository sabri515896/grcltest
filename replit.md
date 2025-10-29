# Grokopedia - AI-Powered Encyclopedia

## Overview

Grokopedia is an AI-powered encyclopedia platform that provides advanced fact-checking, controversy detection, quality analysis, and real-time updates for knowledge articles. The application combines traditional encyclopedia functionality with AI-driven analysis to help users evaluate the reliability and quality of information.

The platform allows users to browse articles, create new content, and leverage AI analysis tools to assess factual accuracy, detect controversial topics, evaluate article quality, and track recent developments related to article subjects.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing (alternative to React Router)
- Design Pattern: Component-based architecture with shared UI components

**UI Component System**
- shadcn/ui component library (Radix UI primitives with Tailwind CSS)
- Material Design principles for information density and structured content
- Custom design system inspired by Wikipedia's clarity, Notion's modern interface, and Linear's typography
- Tailwind CSS for utility-first styling with custom CSS variables for theming

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management and caching
- Custom query client with configured defaults (no refetch on window focus, infinite stale time)
- Component-level state with React hooks (useState, useEffect)

**Typography System**
- Primary: Inter font for headers, UI elements, and body text
- Monospace: JetBrains Mono for data, scores, and technical information
- Responsive type scale from 12px captions to 48px display headings

**Layout System**
- Responsive breakpoints: mobile (< 640px), tablet (768px), desktop (1024px)
- Max-width containers: 7xl for main content, 4xl for article reading, 6xl for dashboard panels
- Fixed 320px sidebar width
- Tailwind spacing primitives (1, 2, 4, 6, 8, 12, 16, 24)

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for RESTful API endpoints
- Custom middleware for request logging and JSON body parsing
- Vite integration for serving the frontend in development mode

**API Structure**
- RESTful endpoints for CRUD operations on articles
- Specialized analysis endpoints for AI-powered features
- Route patterns:
  - `GET /api/articles` - List all articles
  - `GET /api/articles/:id` - Get single article
  - `POST /api/articles` - Create article
  - `PATCH /api/articles/:id` - Update article
  - `DELETE /api/articles/:id` - Delete article
  - `GET /api/analysis/:articleId/:type` - Get cached analysis
  - `POST /api/analysis/:articleId/:type` - Run new analysis
  - `GET /api/stats` - Get platform statistics

**Data Storage Strategy**
- Interface-based storage abstraction (`IStorage`) for flexibility
- Current implementation: In-memory storage with Map data structures
- Seed data included for demonstration purposes
- Designed to be swappable with PostgreSQL implementation (Drizzle ORM configured)

**AI Integration**
- Google Gemini API for content analysis using gemini-2.5-flash-lite model
- Four analysis types:
  - Fact-checking with confidence scores and source verification
  - Controversy detection with viewpoint analysis
  - Quality assessment based on multiple metrics
  - Real-time updates from news sources
- Structured JSON responses with type safety via Zod schemas

### Data Schema & Validation

**Database Schema (Drizzle ORM)**
- Articles table: title, content, summary, categories, metadata (word count, citation count, quality score)
- Analyses table: linked to articles, stores JSON results by analysis type
- UUID primary keys with automatic generation
- Timestamps for tracking creation and modification

**Validation Layer**
- Zod schemas for runtime validation
- Type inference from Drizzle schemas for compile-time safety
- Insert schemas exclude auto-generated fields (id, createdAt)
- Shared types between frontend and backend via `@shared` path alias

### Analysis Result Types

**Fact-Check Analysis**
- Overall score (0-100), claim counts by verification status
- Individual claims with status (verified/disputed/unverified)
- Confidence scores per claim
- Source citations with reliability scores
- Explanations for verification decisions

**Controversy Analysis**
- Controversy score and classification (low/moderate/high)
- Multiple viewpoints with supporting evidence
- Consensus areas identification
- Recommendations for balanced understanding

**Quality Analysis**
- Comprehensive scoring across dimensions (completeness, accuracy, clarity, citations, neutrality, currency)
- Strengths and weaknesses identification
- Specific improvement suggestions

**Updates Analysis**
- Recent developments related to article topics
- Source information with reliability scores
- Relevance scoring (0-100)
- Date tracking and impact assessment

## External Dependencies

### Third-Party Services

**Google Gemini API**
- Model: gemini-2.5-flash-lite (optimized for low latency)
- Usage: All AI analysis features (fact-checking, controversy detection, quality assessment, updates)
- Configuration: API key via `GEMINI_API_KEY` environment variable
- SDK: `@google/genai` package version 1.27.0+
- Response format: Structured JSON via responseMimeType configuration
- Knowledge cutoff: January 2025
- Maximum input tokens: 1,048,576
- Maximum output tokens: 65,536

**PostgreSQL Database (Configured but not yet connected)**
- Neon serverless PostgreSQL via `@neondatabase/serverless`
- Connection: `DATABASE_URL` environment variable
- ORM: Drizzle with automatic migrations in `./migrations` directory
- Note: Application currently uses in-memory storage but is architected to easily switch to PostgreSQL

### UI Component Libraries

**Radix UI Primitives**
- Complete set of unstyled, accessible components
- Components used: Accordion, AlertDialog, Avatar, Checkbox, Dialog, Dropdown, HoverCard, Label, Menubar, NavigationMenu, Popover, Progress, RadioGroup, ScrollArea, Select, Separator, Slider, Switch, Tabs, Toast, Tooltip

**Additional UI Dependencies**
- `embla-carousel-react` - Carousel/slider components
- `lucide-react` - Icon library
- `cmdk` - Command palette component
- `class-variance-authority` - Variant management for styled components
- `date-fns` - Date formatting and manipulation

### Development Tools

**Vite Plugins**
- `@vitejs/plugin-react` - React Fast Refresh support
- `@replit/vite-plugin-runtime-error-modal` - Error overlay
- `@replit/vite-plugin-cartographer` - Development tooling (Replit-specific)
- `@replit/vite-plugin-dev-banner` - Development banner (Replit-specific)

**Build & Type Checking**
- TypeScript with strict mode enabled
- ESBuild for server-side bundling
- Path aliases: `@/` for client, `@shared/` for shared types, `@assets/` for assets

### Form Handling & Validation

- `react-hook-form` - Form state management
- `@hookform/resolvers` - Validation resolver integration
- Zod schemas for form validation rules