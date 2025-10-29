# Grokopedia Clone - Design Guidelines

## Design Approach

**Selected Approach:** Design System + Reference Hybrid
- Primary System: Material Design principles for information density and structured content
- Reference Inspiration: Wikipedia's clarity + Notion's modern interface + Linear's typography
- Rationale: Encyclopedia platforms require high information density, clear hierarchy, and trustworthy presentation while maintaining modern aesthetics

## Core Design Principles

1. **Trust & Authority**: Professional, clean interface that builds credibility
2. **Information Clarity**: Dense content presented with excellent readability
3. **AI Transparency**: Clear visualization of AI analysis results and confidence scores
4. **Scannable Content**: Easy navigation between articles and analysis modes

## Typography System

**Font Families:**
- Primary: Inter (headers, UI elements, body text)
- Monospace: JetBrains Mono (data, scores, technical information)

**Type Scale:**
- Display: 48px/56px, font-weight 700 (main headings)
- H1: 32px/40px, font-weight 700 (article titles)
- H2: 24px/32px, font-weight 600 (section headers)
- H3: 20px/28px, font-weight 600 (subsections)
- Body Large: 18px/28px, font-weight 400 (article content)
- Body: 16px/24px, font-weight 400 (UI text, descriptions)
- Small: 14px/20px, font-weight 400 (metadata, timestamps)
- Caption: 12px/16px, font-weight 500 (labels, badges)

## Layout System

**Spacing Primitives:** Use Tailwind units of 1, 2, 4, 6, 8, 12, 16, 24
- Micro spacing (within components): 1, 2, 4
- Component padding: 4, 6, 8
- Section spacing: 12, 16, 24
- Page margins: 6, 8

**Grid System:**
- Main content: max-w-7xl container
- Article reading width: max-w-4xl (optimal readability)
- Dashboard panels: max-w-6xl
- Sidebar width: 320px (fixed)

**Breakpoints:**
- Mobile: base (< 640px)
- Tablet: md (768px)
- Desktop: lg (1024px)
- Wide: xl (1280px)

## Component Library

### Navigation
**Top Navigation Bar:**
- Fixed header with search bar prominently centered
- Logo/branding on left with icon + "Grokopedia" wordmark
- User profile/settings on right
- Search bar: Full-width on mobile, max-w-2xl on desktop with prominent search icon
- Height: 64px with subtle bottom border

**Analysis Tabs:**
- Horizontal tab bar with 4 primary modes: Fact-Check, Controversy, Quality, Updates
- Active state: Bottom border (2px) + bolder font weight
- Icons paired with labels (Shield, AlertTriangle, BarChart3, TrendingUp)
- Hover state: Slight background tint
- Mobile: Horizontal scroll with snap points

### Content Cards

**Article Display Card:**
- White background with subtle border
- 16px padding on mobile, 24px on desktop
- Article title prominent at top
- Metadata row: timestamp, word count, categories as pill badges
- Clean typography hierarchy with generous line-height

**Analysis Result Cards:**
- Segmented by analysis type with distinctive visual treatment
- Score indicators: Large numbers (32px) with circular progress rings
- Status badges: Color-coded pills (verified=green, disputed=red, unverified=yellow)
- Source citations: Compact list with favicon + title + reliability score
- Expandable sections for detailed explanations

**Claim Cards:**
- Individual claim presented in quoted text style
- Status icon on left (CheckCircle, XCircle, AlertCircle)
- Confidence percentage prominently displayed
- Collapsible "Show Sources" section
- Explanation text in smaller, muted font

### Data Visualization

**Score Displays:**
- Circular progress rings for overall scores (0-100)
- Color coding: >80 (success), 60-79 (warning), <60 (error)
- Large numerical display inside ring
- Subtitle text below indicating rating level

**Bar Indicators:**
- Horizontal bars for metrics (readability, completeness)
- Percentage completion with subtle gradient fills
- Labels on left, values on right

**Stat Grids:**
- 2-4 column grid for key metrics
- Each stat: Large number + descriptive label below
- Light background differentiation
- Icon accent optional

### Interactive Elements

**Primary Button:**
- Full rounded corners (rounded-full)
- Generous padding: px-8 py-3
- Bold font-weight
- Prominent size (text-base or text-lg)

**Secondary Button:**
- Outlined style with 1px border
- Same size/padding as primary
- Transparent background

**Icon Buttons:**
- 40px × 40px touch target
- Circular shape
- Subtle background on hover

### Status Indicators

**Badges/Pills:**
- Fully rounded (rounded-full)
- Small text (12px)
- px-3 py-1 padding
- Color-coded backgrounds with matching text

**Alert Banners:**
- Full-width with icon on left
- Contextual messaging for analysis results
- Dismissible with close button
- Varieties: Info, Success, Warning, Error

## Layout Patterns

### Article View Layout:
- **Left Sidebar** (desktop only): Table of contents, related articles, categories
- **Main Content**: Article text in reading-optimized width (max-w-4xl)
- **Right Panel** (desktop): Quick facts, metadata, actions (fact-check, share)
- **Mobile**: Single column, collapsible TOC at top

### Dashboard Layout:
- **Analysis Tabs**: Sticky horizontal tabs below main nav
- **Results Area**: Full-width with max-w-6xl container
- **Cards Grid**: 1 column mobile, 2 columns tablet, up to 3 columns desktop for data cards
- **Detail Panels**: Expandable sections within cards

### Homepage/Search Layout:
- **Hero Search**: Centered search bar with large heading above
- **Featured Articles**: 3-column grid (1 col mobile) of article cards
- **Recent Analysis**: Timeline-style list of recent fact-checks
- **Stats Dashboard**: 4-column stat grid showing platform metrics

## Images

**Article Images:**
- Feature image at top of article (16:9 ratio)
- Inline images within content (responsive width, max-w-full)
- Thumbnail images in search results and article cards (square, 80×80px)

**Icons:**
- Use Lucide React icon library exclusively
- Consistent 20px size for tab icons
- 16px for inline status icons
- 24-32px for section headings

**Hero Section:**
- No large hero image for homepage
- Focus on prominent search functionality
- Clean, text-driven design with subtle gradient background

## Special Considerations

**Trust Indicators:**
- Verification badges prominently displayed
- Source reliability scores (0-100) with color coding
- Citation counts visible
- "Last updated" timestamps for freshness

**AI Analysis Visualization:**
- Clear differentiation between AI-analyzed and human-verified
- Confidence scores always visible
- Multi-source verification displayed clearly
- Explanation text for AI decisions

**Loading States:**
- Skeleton screens for article loading
- Progress indicators for analysis operations
- Animated pulsing for active AI processing

**Information Density:**
- Prioritize content over whitespace in analysis views
- Use collapsible sections to manage density
- Tabbed interfaces to separate concerns
- Clear visual hierarchy prevents overwhelming users

**Responsive Behavior:**
- Search-first mobile experience
- Simplified analysis views on mobile (vertical stacking)
- Touch-friendly 44px minimum tap targets
- Horizontal scrolling tabs where needed