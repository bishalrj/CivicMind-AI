# CivicMind AI

**AI-Powered Civic Intelligence Platform for Smarter Urban Governance**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-Vision-4285F4?style=flat-square&logo=google)](https://ai.google.dev/)
[![Google AI Studio](https://img.shields.io/badge/Google_AI_Studio-Enabled-34A853?style=flat-square&logo=google)](https://aistudio.google.com/)
[![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-Leaflet-7EBC6F?style=flat-square&logo=openstreetmap)](https://www.openstreetmap.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

---

> CivicMind AI bridges the gap between citizens and municipal governments by transforming raw infrastructure complaints into structured, AI-verified, geo-tagged intelligence — enabling data-driven urban governance at scale.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
  - [System Architecture](#1-system-architecture)
  - [AI Processing Pipeline](#2-ai-processing-pipeline)
  - [Issue Lifecycle](#3-issue-lifecycle-diagram)
  - [Database Schema](#4-database-er-diagram)
  - [AI Decision Support Workflow](#5-ai-decision-support-workflow)
  - [Application Flow](#6-application-flow-diagram)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Google AI Integration](#google-ai-integration)
- [Performance Optimizations](#performance-optimizations)
- [Security](#security)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [License](#license)

---

## Overview

CivicMind AI is a full-stack intelligent civic issue management platform designed for the modern Smart City. Citizens photograph infrastructure problems — potholes, broken streetlights, drainage failures, illegal dumping — and the platform does the rest.

Using Google Gemini Vision, every uploaded image is analyzed in real time: the issue type is classified, a severity score is assigned, and an AI-generated resolution recommendation is produced for municipal decision-makers. Issues are geo-tagged via Nominatim-powered location autocomplete and rendered on interactive Leaflet maps.

The platform closes the civic feedback loop by combining community verification, issue lifecycle tracking, predictive analytics, and a gamified contribution system — creating a self-reinforcing cycle of citizen engagement and government accountability.

---

## Features

### AI Image Analysis

Images uploaded by citizens are sent directly to the Google Gemini Vision model. The model examines visual cues — road surface degradation, water pooling, structural damage, waste accumulation — and returns a structured interpretation of the scene. This eliminates subjective reporting and ensures every submission contains machine-readable, actionable content.

### AI Issue Categorization

Gemini classifies each reported issue into a predefined civic taxonomy: Road & Pavement, Water & Drainage, Street Lighting, Waste Management, Public Safety, Green Spaces, or Other Infrastructure. Classification is performed via prompt engineering on the vision output, ensuring consistent categorization across all submissions regardless of how a citizen phrases their report.

### Severity Scoring

Each issue receives a severity score from 1 to 10 derived from a combination of visual analysis and contextual reasoning. Gemini evaluates factors such as visible damage extent, potential public safety risk, and likely deterioration speed. This score feeds directly into municipal prioritization queues.

### Geo-tagged Reporting

Every issue submission is anchored to precise geographic coordinates. Citizens can search for locations using Nominatim-powered autocomplete or drop a pin directly on the Leaflet map. Coordinates are stored in Supabase alongside the issue record, enabling all spatial queries and map-layer rendering.

### Interactive Maps

The platform renders all submitted issues as clustered map markers on an OpenStreetMap base layer via Leaflet. Markers are color-coded by severity and filterable by category. Clicking a marker opens an issue detail panel with AI analysis results, verification count, and current status.

### Location Autocomplete

The location search field uses the Nominatim geocoding API to provide address suggestions as citizens type. Selected suggestions auto-populate coordinates and a human-readable location string, reducing input errors and ensuring spatial accuracy.

### Community Verification

Logged-in citizens can upvote or verify existing reports, signaling that an issue is genuine, persistent, or worsening. Verification counts are displayed on issue cards and factored into the AI decision support engine's prioritization output. This creates a distributed, crowd-sourced quality control layer.

### Issue Lifecycle Tracking

Every issue progresses through a defined lifecycle: Reported → Community Verified → In Progress → Resolved. Status transitions can be triggered by municipal users and are timestamped for full audit history. Citizens receive status context directly from the dashboard.

### Impact Dashboard

The Impact Dashboard aggregates platform-wide statistics: total issues reported, percentage resolved, average time to resolution by category, most active neighborhoods, and severity distribution. All metrics update in real time from Supabase queries.

### AI Decision Support

Municipal users can trigger an AI Decision Support analysis from the dashboard. The system aggregates current issue metrics, feeds them to Gemini with a structured reasoning prompt, and returns prioritized recommendations: which categories need urgent attention, which neighborhoods are underserved, and what resource allocation is suggested. Results are cached in Supabase to avoid redundant API calls.

### Predictive Community Insights

The predictive analytics module identifies temporal and spatial patterns across historical issue data. Gemini reasons over aggregated metrics to surface forward-looking insights: categories trending upward, neighborhoods with accelerating report volume, and seasonal infrastructure risk factors. Insights are rendered on a dedicated panel in the dashboard.

### Gamification

Citizen contributions are rewarded with a points system. Submitting a verified issue, having a report resolved, and verifying other citizens' reports all award points. Points accumulate on a persistent profile and determine leaderboard ranking.

### Dynamic Leaderboard

The leaderboard ranks all registered citizens by contribution points in real time. It displays top contributors by name and point total, refreshes on each dashboard load, and highlights the current user's rank relative to the community.

### Responsive UI

The entire interface is built with TailwindCSS utility classes and is fully responsive across mobile, tablet, and desktop breakpoints. The reporting flow is designed to function on a mobile browser in the field, where most civic issue photography occurs.

### Real-time Analytics

Dashboard metrics are fetched using parallel Supabase queries with `Promise.all`, ensuring the analytics panel loads in a single round-trip. Key performance indicators update on each page visit without requiring a manual refresh.

---

## Architecture

### 1. System Architecture

```mermaid
graph TD
    A[Citizen / Municipal User] --> B[Next.js Frontend]
    B --> C[Next.js API Routes]
    C --> D[Supabase PostgreSQL]
    C --> E[Google Gemini API]
    C --> F[OpenStreetMap / Nominatim]
    D --> G[Leaderboard Engine]
    D --> H[Analytics Dashboard]
    E --> I[AI Vision Analysis]
    E --> J[Decision Support Reasoning]
    F --> K[Geo-tag / Location Autocomplete]
    G --> B
    H --> B
    I --> C
    J --> C
    K --> B
```

### 2. AI Processing Pipeline

```mermaid
flowchart TD
    A[Citizen Captures Image] --> B[Image Upload via Frontend]
    B --> C[API Route: /api/analyze]
    C --> D[Gemini Vision Model]
    D --> E[Issue Classification]
    E --> F[Severity Score 1-10]
    F --> G[Resolution Recommendation]
    G --> H[Structured JSON Response]
    H --> I[Supabase: issues table]
    I --> J[Impact Dashboard]
    I --> K[Interactive Map Layer]
```

### 3. Issue Lifecycle Diagram

```mermaid
stateDiagram-v2
    [*] --> Reported : Citizen submits with image
    Reported --> CommunityVerified : Peers upvote / confirm
    CommunityVerified --> InProgress : Municipality acknowledges
    InProgress --> Resolved : Issue fixed and closed
    Resolved --> [*]
    InProgress --> Reported : Re-opened if unresolved
```

### 4. Database ER Diagram

```mermaid
erDiagram
    issues {
        uuid id PK
        text title
        text description
        text category
        int severity_score
        text status
        float latitude
        float longitude
        text location_name
        text image_url
        text ai_analysis
        text ai_recommendation
        uuid user_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    verifications {
        uuid id PK
        uuid issue_id FK
        uuid user_id FK
        timestamptz verified_at
    }

    community_stats {
        uuid id PK
        uuid user_id FK
        int points
        int issues_reported
        int issues_verified
        int issues_resolved
        timestamptz updated_at
    }

    cached_insights {
        uuid id PK
        text insight_type
        jsonb content
        timestamptz generated_at
        timestamptz expires_at
    }

    issues ||--o{ verifications : "receives"
    issues }o--|| community_stats : "contributes to"
    cached_insights ||--o{ issues : "aggregates"
```

### 5. AI Decision Support Workflow

```mermaid
flowchart TD
    A[Municipal Dashboard Request] --> B[Local Analytics Engine]
    B --> C[Parallel Supabase Queries]
    C --> D[Aggregated Metrics: category counts, severity avg, resolution rates]
    D --> E{Cache Valid?}
    E -- Yes --> F[Return Cached Insights]
    E -- No --> G[Gemini Reasoning Prompt]
    G --> H[Prioritized Municipal Recommendations]
    H --> I[Write to cached_insights table]
    I --> J[Render on Dashboard]
    F --> J
```

### 6. Application Flow Diagram

```mermaid
flowchart TD
    A[Landing Page] --> B[Authenticate / Continue as Guest]
    B --> C[Report Issue Page]
    C --> D[Upload Image]
    D --> E[Gemini AI Analysis]
    E --> F[Review AI Results]
    F --> G[Location Selection via Map / Autocomplete]
    G --> H[Submit Issue to Supabase]
    H --> I[Public Dashboard]
    I --> J[Community Verification]
    I --> K[Impact Analytics]
    I --> L[Leaderboard]
    J --> M[Status: Community Verified]
    K --> N[Predictive Insights Panel]
    L --> O[Citizen Rank & Points]
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 15, React, TypeScript | SSR-capable application shell and UI |
| Styling | TailwindCSS | Utility-first responsive design |
| Backend | Next.js API Routes | Serverless endpoint handling |
| Database | Supabase (PostgreSQL) | Persistent storage, auth, real-time |
| AI Vision | Google Gemini API | Image analysis, classification, scoring |
| AI Reasoning | Google AI Studio | Prompt engineering, decision support |
| Maps | Leaflet + OpenStreetMap | Interactive geospatial visualization |
| Geocoding | Nominatim | Address search and reverse geocoding |
| Deployment | Google Cloud | Production hosting |

---

## Project Structure

```
civicmind-ai/
├── app/                          # Next.js App Router
│   ├── api/                      # Serverless API routes
│   │   ├── analyze/              # Gemini Vision analysis endpoint
│   │   ├── issues/               # CRUD operations for civic issues
│   │   ├── verify/               # Community verification endpoint
│   │   ├── insights/             # AI decision support + caching
│   │   └── leaderboard/          # Points and ranking queries
│   ├── dashboard/                # Impact dashboard page
│   ├── report/                   # Issue reporting flow
│   ├── map/                      # Full-screen map view
│   ├── leaderboard/              # Community leaderboard page
│   └── page.tsx                  # Landing page
│
├── components/                   # Reusable UI components
│   ├── map/
│   │   ├── IssueMap.tsx          # Leaflet map with clustered markers
│   │   └── LocationPicker.tsx    # Drag-to-place pin + Nominatim search
│   ├── issues/
│   │   ├── IssueCard.tsx         # Summary card with severity badge
│   │   ├── IssueDetail.tsx       # Full detail panel with AI output
│   │   └── IssueLifecycle.tsx    # Status stepper component
│   ├── dashboard/
│   │   ├── MetricsGrid.tsx       # KPI tiles
│   │   ├── InsightsPanel.tsx     # Predictive AI insights
│   │   └── CategoryChart.tsx     # Issue breakdown by type
│   ├── ai/
│   │   ├── AnalysisResult.tsx    # Renders Gemini structured output
│   │   └── DecisionSupport.tsx   # Municipal recommendation panel
│   ├── leaderboard/
│   │   └── LeaderboardTable.tsx  # Ranked citizen contributions
│   └── ui/                       # Shared primitives: Button, Badge, Modal
│
├── lib/                          # Core business logic
│   ├── gemini.ts                 # Gemini API client and prompt templates
│   ├── supabase.ts               # Supabase client initialization
│   ├── analytics.ts              # Aggregation and metrics functions
│   ├── cache.ts                  # Insight caching layer
│   └── scoring.ts                # Points and gamification logic
│
├── types/                        # Shared TypeScript interfaces
│   ├── issue.ts
│   ├── verification.ts
│   └── insight.ts
│
├── public/                       # Static assets
│   └── icons/                    # Category and severity icons
│
├── .env.local                    # Local environment variables (gitignored)
├── .env.example                  # Template for required variables
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # TailwindCSS theme configuration
└── tsconfig.json                 # TypeScript compiler options
```

---

## Google AI Integration

CivicMind AI uses Google Gemini as its core reasoning engine across three distinct workflows.

### Vision Analysis

When a citizen uploads an image, the raw base64-encoded image is sent to `gemini-1.5-flash` via the `generateContent` API. The prompt instructs the model to identify the infrastructure problem type, assess visible damage, and return a structured JSON object containing the category, severity score, a plain-language description, and a recommended action.

```typescript
// lib/gemini.ts
const analysisPrompt = `
You are a civic infrastructure assessment AI. Analyze this image and return a JSON object with:
- category: one of [Road & Pavement, Water & Drainage, Street Lighting, Waste Management, Public Safety, Green Spaces, Other Infrastructure]
- severity: integer 1-10 where 10 is immediate public safety risk
- description: one sentence describing the observed problem
- recommendation: one sentence suggesting the appropriate municipal response
Return only valid JSON, no explanation.
`;
```

### Decision Support Reasoning

When a municipal user requests a decision support report, the platform fetches aggregated metrics from Supabase — open issue counts by category, average severity by neighborhood, resolution rate over the past 30 days — and passes them as structured context to `gemini-1.5-pro`. The model performs multi-step reasoning over the data and returns prioritized action recommendations.

```typescript
// lib/gemini.ts
const decisionPrompt = `
You are an urban planning AI advisor. Given the following civic issue metrics for this municipality:
${JSON.stringify(metrics)}
Identify the top 3 areas requiring immediate resource allocation, explain your reasoning, and suggest concrete next steps.
Return a JSON array of recommendations with fields: priority, category, rationale, action.
`;
```

### Predictive Community Insights

Trend data — weekly report volumes by category, severity escalation patterns, neighborhood activity spikes — is fed to Gemini with a forecasting prompt. The model identifies leading indicators and surfaces predicted problem areas before they escalate. Results are cached in the `cached_insights` table with a configurable TTL to control API spend.

### Prompt Engineering Principles

All Gemini prompts in CivicMind AI follow these conventions:

| Principle | Implementation |
|---|---|
| Role assignment | Each prompt opens with an explicit persona declaration |
| Structured output | All prompts specify exact JSON schema with field names and types |
| Constraint injection | Enumerated values for categories prevent hallucinated classifications |
| Context grounding | Decision support prompts embed live metric snapshots |
| Output-only instruction | Prompts explicitly forbid preamble or explanation text |

---

## Performance Optimizations

**Parallel Data Fetching**
Dashboard metrics are fetched using `Promise.all` across multiple Supabase queries, collapsing what would be sequential waterfall requests into a single parallel round-trip.

**AI Response Caching**
Gemini decision support and predictive insight responses are written to the `cached_insights` table with an expiry timestamp. Subsequent requests within the TTL window return the cached result without incurring an API call.

**Optimized Supabase Queries**
All issue list queries use column selection (`.select('id, title, category, severity_score, status, latitude, longitude')`) rather than wildcard fetches, minimizing payload size for map rendering.

**Dynamic Imports**
The Leaflet map component is loaded with `next/dynamic` and `ssr: false` to prevent server-side rendering of browser-only map APIs and reduce initial bundle size.

**Image Optimization**
Uploaded images are served through Next.js `<Image>` with automatic format conversion, lazy loading, and responsive size hints, reducing LCP on issue detail pages.

**Lazy Loading**
Dashboard panels below the fold use React's lazy loading and Suspense boundaries to defer non-critical component hydration.

---

## Security

**Environment Variable Isolation**
The Google Gemini API key and Supabase service role key are stored exclusively in `.env.local` and accessed only from server-side API routes. They are never exposed to the client bundle.

**Input Validation**
All API route handlers validate incoming request bodies against expected schemas before processing. Category values are validated against the canonical enum before being written to Supabase.

**Protected API Keys**
The Gemini API key is injected server-side via `process.env` within Next.js API routes. The Supabase anon key (used client-side) is scoped to public read operations only; mutations require the service role key available only server-side.

**Supabase Row-Level Security**
RLS policies on the `issues`, `verifications`, and `community_stats` tables enforce that users can only write records tied to their own authenticated user ID. Read access to resolved public issues is open; sensitive municipal analytics require a scoped role.

---

## Installation

### Prerequisites

- Node.js 18.x or higher
- npm or pnpm
- A Supabase project (free tier sufficient)
- A Google AI Studio API key with Gemini access

### Clone the Repository

```bash
git clone https://github.com/your-username/civicmind-ai.git
cd civicmind-ai
```

### Install Dependencies

```bash
npm install
# or
pnpm install
```

### Configure Environment Variables

```bash
cp .env.example .env.local
```

Populate `.env.local` with your credentials. See [Environment Variables](#environment-variables) for the full reference.

### Set Up the Database

Run the SQL migration in your Supabase project's SQL editor:

```bash
# Schema file location
supabase/migrations/001_initial_schema.sql
```

This creates the `issues`, `verifications`, `community_stats`, and `cached_insights` tables and applies RLS policies.

### Run in Development

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Build for Production

```bash
npm run build
npm start
```

---

## Environment Variables

Create `.env.local` from the following template:

```env
# .env.example

# ── Supabase ──────────────────────────────────────────────
# Found in: Supabase Dashboard > Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# ── Google Gemini ─────────────────────────────────────────
# Found in: Google AI Studio > API Keys
GEMINI_API_KEY=your-gemini-api-key

# ── Application ───────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ── AI Caching ────────────────────────────────────────────
# TTL in seconds for cached Gemini insight responses (default: 3600)
INSIGHT_CACHE_TTL_SECONDS=3600
```

> The `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` must never be prefixed with `NEXT_PUBLIC_`. They are only accessed from server-side API routes.

---

## Screenshots

<details>
<summary>Landing Page</summary>

![Landing Page](docs/screenshots/landing.png)

The hero section introduces CivicMind AI with a live issue count and a direct call to action for reporting.

</details>

<details>
<summary>Issue Reporting Flow</summary>

![Report Issue](docs/screenshots/report.png)

Citizens upload an image, review AI-generated analysis results, and confirm location before submitting.

</details>

<details>
<summary>Interactive Map</summary>

![Interactive Map](docs/screenshots/map.png)

Clustered markers across the city, color-coded by severity, with category filter controls.

</details>

<details>
<summary>Issue Detail Panel</summary>

![Issue Detail](docs/screenshots/issue-detail.png)

Full AI analysis output, severity badge, community verification count, and lifecycle status tracker.

</details>

<details>
<summary>Impact Dashboard</summary>

![Impact Dashboard](docs/screenshots/dashboard.png)

KPI tiles, category breakdown chart, resolution rate trends, and the AI decision support panel.

</details>

<details>
<summary>Leaderboard</summary>

![Leaderboard](docs/screenshots/leaderboard.png)

Top citizen contributors ranked by points, with the authenticated user's rank highlighted.

</details>

<details>
<summary>AI Analysis Output</summary>

![AI Analysis](docs/screenshots/ai-analysis.png)

Structured Gemini Vision output: detected category, severity score, problem description, and recommended municipal action.

</details>

<details>
<summary>Predictive Insights Panel</summary>

![Predictive Insights](docs/screenshots/insights.png)

AI-generated forward-looking analysis of trending issue categories and high-risk neighborhoods.

</details>

---

## Future Enhancements

| Enhancement | Description | Priority |
|---|---|---|
| Push Notifications | Notify citizens when their reported issue changes status | High |
| Municipal Portal | Dedicated authenticated interface for government users to action recommendations | High |
| Multi-language Support | i18n for regional language reporting | Medium |
| Offline Mode | PWA support for image capture and queuing in low-connectivity areas | Medium |
| Duplicate Detection | Semantic similarity search to cluster near-duplicate reports at the same location | Medium |
| Automated Status Updates | Webhook-driven status transitions when municipal work orders are closed | Medium |
| Historical Trend API | Public REST API for researchers and third-party civic tech integrations | Low |
| Computer Vision Fine-tuning | Domain-specific model fine-tuning on labeled civic infrastructure datasets | Low |
| Resident Demographics Layer | Overlay deprivation index data to identify equity gaps in issue resolution rates | Low |

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

<div align="center">

Built for civic impact. Powered by Google Gemini. Grounded in open data.

</div>
