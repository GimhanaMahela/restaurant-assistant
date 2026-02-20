# Future Improvements — La Maison Gourmet Restaurant Assistant

> **Living document** — updated as features are completed or priorities change.
> Last updated: 2026-02-20

---

## Project State Snapshot

| Dimension | Current State |
|---|---|
| AI Model | Google Gemini 2.0 Flash |
| Intent System | 4-node LangGraph (menu_query, recommendation, order, general) |
| Order Handling | LLM free-text parsing + 3-tier fuzzy matching |
| Chat History | Client-side only (localStorage) |
| Database | SQLite (dev-grade) |
| Auth | None |
| Tests | Zero |
| Deployment | Local dev only |

---

## Phase Overview

```
Phase 1 — Stabilize (0–2 weeks)       → Security + reliability hardening
Phase 2 — Strengthen (2–6 weeks)      → AI upgrades + backend architecture
Phase 3 — Enrich (6–12 weeks)         → New customer-facing features
Phase 4 — Operate (3–6 months)        → Admin, payments, real-time
Phase 5 — Scale (6–12 months)         → Production infrastructure + enterprise
```

---

## Phase 1 — Stabilize
**Goal:** Make the existing system safe, reliable, and testable before adding new features.

### 1.1 Security Hardening

| # | Task | Effort | Impact |
|---|---|---|---|
| 1.1.1 | Add `helmet` middleware for HTTP security headers (CSP, HSTS, X-Frame-Options) | 1 hour | High |
| 1.1.2 | Add `express-rate-limit` on `POST /api/chat` to prevent LLM abuse | 1 hour | High |
| 1.1.3 | Add `zod` schema validation on all incoming API request bodies | 1 day | High |
| 1.1.4 | Add `git-secrets` or `.gitleaks.toml` to prevent API key leaks | 2 hours | Medium |
| 1.1.5 | Sanitize all user inputs before passing to LangGraph pipeline | 0.5 days | High |

### 1.2 Backend Reliability

| # | Task | Effort | Impact |
|---|---|---|---|
| 1.2.1 | Expand `GET /health` to check DB connectivity, ChromaDB, and LLM key validity | 2 hours | Medium |
| 1.2.2 | Replace `console.log` with `pino` structured logger (request IDs, log levels) | 0.5 days | Medium |
| 1.2.3 | Add `API versioning` — prefix all routes with `/api/v1/` | 2 hours | Medium |
| 1.2.4 | Persist conversation history to SQLite (add `messages` table, keep localStorage as cache) | 0.5 days | High |

### 1.3 First Tests

| # | Task | Effort | Impact |
|---|---|---|---|
| 1.3.1 | Add `vitest` and write unit tests for fuzzy matching logic (most bug-prone area) | 1 day | High |
| 1.3.2 | Add `supertest` integration tests for chat, menu, and order routes | 1 day | High |
| 1.3.3 | Set up GitHub Actions CI to run tests + TypeScript type-check on every PR | 0.5 days | Medium |

### 1.4 Quick UX Wins

| # | Task | Effort | Impact |
|---|---|---|---|
| 1.4.1 | Surface `dietary_tags` in the chat UI — data exists but is unused | 0.5 days | Medium |
| 1.4.2 | Add dietary tag filter buttons on the Menu page (vegan, gluten-free, spicy) | 0.5 days | Medium |
| 1.4.3 | Verify `StreamingIndicator` UX — confirm typing animation displays correctly during SSE | 1 hour | Low |

**Phase 1 Exit Criteria:**
- All API routes have input validation
- Rate limiting is active on `/api/chat`
- Chat history is persisted server-side
- Fuzzy matching logic has unit test coverage
- CI pipeline runs on every PR

---

## Phase 2 — Strengthen
**Goal:** Upgrade the AI core, harden the backend architecture, and improve order reliability.

### 2.1 AI Model Upgrade

| # | Task | Effort | Impact |
|---|---|---|---|
| 2.1.1 | **Switch LLM to Claude Sonnet/Opus** — better structured output, superior multi-turn context, native tool use | 1–2 days | Very High |
| 2.1.2 | Migrate `llm.service.ts` to use `@anthropic-ai/sdk` (or LangChain's Anthropic adapter) | 1 day | Very High |
| 2.1.3 | Update all node prompts for Claude's prompt style (system messages, XML tags) | 0.5 days | High |

### 2.2 Structured Tool/Function Calling for Orders

| # | Task | Effort | Impact |
|---|---|---|---|
| 2.2.1 | Replace LLM free-text order parsing + fuzzy matching with Claude tool use (`add_to_cart`, `remove_item`, `update_quantity`, `confirm_order`, `cancel_order`) | 2–3 days | Very High |
| 2.2.2 | Define strict Zod schemas for each tool's input, ensuring type-safe order actions | 0.5 days | High |
| 2.2.3 | Add `view_order` tool that returns a structured summary the LLM can narrate to the user | 0.5 days | Medium |

> **Why this matters:** The current approach relies on LLM-generated free-text JSON + 3-tier fuzzy matching — a fragile combination. Native function calling eliminates both failure points.

### 2.3 Intent Classification Improvements

| # | Task | Effort | Impact |
|---|---|---|---|
| 2.3.1 | Add confidence scoring on router node — fall back gracefully on low-confidence classifications | 1 day | Medium |
| 2.3.2 | Add a 5th intent: `reservation` to separate future booking flows from order flows | 0.5 days | Medium |
| 2.3.3 | Expand router context window from last 4 messages to full session summary | 0.5 days | Medium |

### 2.4 Database & Backend Architecture

| # | Task | Effort | Impact |
|---|---|---|---|
| 2.4.1 | Add `drizzle-orm` (or `knex`) for versioned database migrations instead of raw SQL in `database.ts` | 1 day | Medium |
| 2.4.2 | Add `Redis` caching for menu items and popular embeddings (menu data rarely changes) | 1–2 days | Medium |
| 2.4.3 | Add a `PostgreSQL` option alongside SQLite — abstract behind a repository layer for easy swap | 2–3 days | Medium |
| 2.4.4 | Extend `orders` table with `table_number` column for future QR code system | 0.5 days | Low |

### 2.5 Expanded Test Coverage

| # | Task | Effort | Impact |
|---|---|---|---|
| 2.5.1 | Add `@testing-library/react` tests for `ChatWindow`, `OrderCart`, and `MenuBrowser` | 2 days | Medium |
| 2.5.2 | Add snapshot/evaluation tests for intent classification regressions | 1 day | Medium |
| 2.5.3 | Add `Playwright` E2E test for the critical path: Browse menu → Chat to order → Confirm order | 1–2 days | High |

**Phase 2 Exit Criteria:**
- Claude is the active LLM
- Orders are processed via structured function calling (no more fuzzy matching)
- Database migrations are managed by a migration tool
- E2E test covers the full order flow

---

## Phase 3 — Enrich
**Goal:** Add high-value customer-facing features that differentiate the assistant.

### 3.1 Multi-modal Menu Queries

| # | Task | Effort | Impact |
|---|---|---|---|
| 3.1.1 | Allow users to upload a food photo and ask "what's in this?" or "do you have something like this?" | 2–3 days | High |
| 3.1.2 | Use Claude's vision input to describe uploaded images in the context of the restaurant menu | 1 day | High |
| 3.1.3 | Extend `POST /api/chat` to accept `multipart/form-data` for image + text | 1 day | Medium |

### 3.2 Smarter Personalized Recommendations

| # | Task | Effort | Impact |
|---|---|---|---|
| 3.2.1 | Persist user dietary preferences per session (once stated, remembered throughout) | 0.5 days | High |
| 3.2.2 | Use order history within the session to influence recommendations (avoid re-suggesting already ordered items) | 1 day | High |
| 3.2.3 | Add time-of-day context to recommendations (breakfast, lunch, dinner, late-night suggestions) | 0.5 days | Medium |
| 3.2.4 | Track per-item popularity across all sessions to surface "most popular" recommendations | 1 day | Medium |

### 3.3 Reservation Management

| # | Task | Effort | Impact |
|---|---|---|---|
| 3.3.1 | Add a `reservations` table (date, time, party_size, name, contact, status) | 0.5 days | High |
| 3.3.2 | Add a LangGraph reservation node with date/time parsing via Claude | 2 days | High |
| 3.3.3 | Add `POST /api/reservations` and `GET /api/reservations` endpoints | 0.5 days | Medium |
| 3.3.4 | Send confirmation messages with booking summary in the chat | 0.5 days | Medium |

### 3.4 Table / QR Code System

| # | Task | Effort | Impact |
|---|---|---|---|
| 3.4.1 | Generate unique QR codes per table (e.g., `/table/12`) that pre-set `table_number` in the session | 1 day | High |
| 3.4.2 | Associate orders with table numbers — display in kitchen view | 0.5 days | High |
| 3.4.3 | Build a simple QR code generator/print page for restaurant staff | 0.5 days | Low |

### 3.5 Nutritional & Allergen Information

| # | Task | Effort | Impact |
|---|---|---|---|
| 3.5.1 | Extend `menu_items` schema with `calories`, `allergens` (JSON array), `macros` (JSON) | 0.5 days | Medium |
| 3.5.2 | Update seed data and PDF parser to extract/include nutritional info | 1 day | Medium |
| 3.5.3 | Allow users to ask "what are the calories in X?" or "is X nut-free?" via the chat | 0.5 days | High |

### 3.6 Multi-language Support

| # | Task | Effort | Impact |
|---|---|---|---|
| 3.6.1 | Add `i18next` + `react-i18next` to the frontend | 1 day | Medium |
| 3.6.2 | Extract all UI strings into translation files (English baseline) | 1 day | Medium |
| 3.6.3 | Add language selector in the header (English, French, Spanish, Japanese) | 0.5 days | Medium |
| 3.6.4 | Instruct the LLM to respond in the user's detected/selected language | 0.5 days | High |

**Phase 3 Exit Criteria:**
- Users can upload food images and get menu-contextual responses
- Reservations can be made via chat
- QR codes are generated for tables
- Nutritional/allergen data is queryable

---

## Phase 4 — Operate
**Goal:** Build restaurant operator tooling and enable real business workflows.

### 4.1 Admin Dashboard

| # | Task | Effort | Impact |
|---|---|---|---|
| 4.1.1 | Add a protected `/admin` route with basic password auth | 1 day | High |
| 4.1.2 | Menu management UI: add, edit, disable, and delete menu items without touching the DB | 3 days | Very High |
| 4.1.3 | Order management view: see all active orders, mark as preparing / ready / delivered | 2 days | Very High |
| 4.1.4 | Analytics dashboard: most ordered items, peak hours, revenue per day, popular categories | 3–5 days | High |
| 4.1.5 | Reservation calendar view with daily booking grid | 2–3 days | Medium |

### 4.2 Kitchen Display System (KDS)

| # | Task | Effort | Impact |
|---|---|---|---|
| 4.2.1 | Add WebSocket server to backend (using `socket.io` or `ws`) | 1 day | High |
| 4.2.2 | Emit order events in real-time when orders are confirmed via chat | 0.5 days | High |
| 4.2.3 | Build a `/kitchen` route — a live ticket board showing incoming orders by table | 2–3 days | Very High |
| 4.2.4 | Allow kitchen staff to mark items as "started", "ready" and notify the customer's chat | 1–2 days | High |

### 4.3 Payment Integration

| # | Task | Effort | Impact |
|---|---|---|---|
| 4.3.1 | Integrate Stripe — create payment intent when order is confirmed | 2–3 days | Very High |
| 4.3.2 | Add a payment step in the order flow: after `confirm_order`, trigger a checkout link | 1–2 days | Very High |
| 4.3.3 | Handle Stripe webhooks for `payment_intent.succeeded` to mark orders as paid | 1 day | High |
| 4.3.4 | Generate and display digital receipt in the chat on successful payment | 1 day | Medium |

### 4.4 Authentication System

| # | Task | Effort | Impact |
|---|---|---|---|
| 4.4.1 | Add customer-facing auth: table code (PIN per table) or SMS OTP for order accountability | 2 days | High |
| 4.4.2 | Add staff/admin JWT auth to protect `/admin` and `/kitchen` routes | 2 days | Very High |
| 4.4.3 | Add `users` table with roles: `customer`, `staff`, `admin` | 0.5 days | High |
| 4.4.4 | Implement refresh token rotation + secure cookie storage for staff sessions | 1 day | Medium |

### 4.5 Frontend UX Polish

| # | Task | Effort | Impact |
|---|---|---|---|
| 4.5.1 | Replace spinners with skeleton loading screens for menu items and order history | 1 day | Medium |
| 4.5.2 | Add optimistic UI for orders — update cart instantly, reconcile with server response | 1 day | Medium |
| 4.5.3 | Add toast notification system (e.g., `sonner`) for non-blocking order confirmations | 0.5 days | Medium |
| 4.5.4 | Add dark mode with `prefers-color-scheme` detection and manual toggle | 1–2 days | Low |
| 4.5.5 | Full mobile responsiveness audit and layout fixes for the chat + cart + menu panel | 2 days | High |
| 4.5.6 | Accessibility (a11y) pass: ARIA roles on `ChatWindow`, `MessageBubble`, form elements | 1–2 days | Medium |

**Phase 4 Exit Criteria:**
- Admins can manage menus and view analytics without touching the database
- Kitchen receives real-time order tickets via WebSocket
- Customers can pay via Stripe within the chat flow
- Staff and admin routes are protected by JWT auth

---

## Phase 5 — Scale
**Goal:** Harden for production traffic, multi-restaurant support, and enterprise-grade operations.

### 5.1 Production Infrastructure

| # | Task | Effort | Impact |
|---|---|---|---|
| 5.1.1 | Migrate from SQLite to PostgreSQL for production workloads (concurrent requests, backups) | 2–3 days | Very High |
| 5.1.2 | Dockerize backend and frontend — extend `docker-compose.yml` with all services | 1–2 days | High |
| 5.1.3 | Add Nginx reverse proxy with SSL termination in front of Express | 1 day | High |
| 5.1.4 | Set up separate configs for `dev`, `staging`, `production` via environment profiles | 0.5 days | Medium |
| 5.1.5 | Automate `restaurant.db` backups with a cron job or pg_dump for Postgres | 0.5 days | High |

### 5.2 Observability & Monitoring

| # | Task | Effort | Impact |
|---|---|---|---|
| 5.2.1 | Add `Sentry` for frontend and backend error tracking with source maps | 0.5 days | High |
| 5.2.2 | Add uptime monitoring (Better Uptime, UptimeRobot, or Grafana Cloud) | 0.5 days | Medium |
| 5.2.3 | Expose Prometheus metrics endpoint (`/metrics`) — latency, error rates, LLM token usage | 1–2 days | Medium |
| 5.2.4 | Build Grafana dashboard for request rates, LLM costs, and order volume | 1–2 days | Low |

### 5.3 Multi-Restaurant / SaaS Mode

| # | Task | Effort | Impact |
|---|---|---|---|
| 5.3.1 | Add `tenant_id` to all DB tables — menu items, orders, reservations scoped per restaurant | 2–3 days | Very High |
| 5.3.2 | Add restaurant onboarding flow: configure name, branding, and upload menu PDF | 3–5 days | Very High |
| 5.3.3 | Isolate ChromaDB collections per tenant for independent vector stores | 1 day | High |
| 5.3.4 | Add a super-admin dashboard to manage all tenants and usage billing | 5–10 days | High |
| 5.3.5 | Add usage-based billing with Stripe Billing per restaurant per month | 3–5 days | Very High |

### 5.4 Advanced AI Capabilities

| # | Task | Effort | Impact |
|---|---|---|---|
| 5.4.1 | Add long-term user memory across sessions (opt-in) — remember dietary preferences, favorite dishes | 2–3 days | High |
| 5.4.2 | Add a feedback loop: thumbs up/down on AI responses to improve future prompts | 1 day | Medium |
| 5.4.3 | Fine-tune or prompt-cache frequently used embeddings to reduce latency and cost | 2–3 days | Medium |
| 5.4.4 | Add a voice interface — speech-to-text input and text-to-speech output for accessibility | 3–5 days | Medium |
| 5.4.5 | Proactive recommendations — AI suggests add-ons while user is ordering ("Would you like a dessert?") | 1 day | High |

### 5.5 CI/CD & Developer Experience

| # | Task | Effort | Impact |
|---|---|---|---|
| 5.5.1 | Complete GitHub Actions pipeline: lint + type-check + unit tests + E2E tests on every PR | 1 day | High |
| 5.5.2 | Add automated deployment to a cloud provider (Fly.io, Railway, or AWS ECS) on merge to `main` | 1–2 days | High |
| 5.5.3 | Add semantic versioning and automated changelog generation | 0.5 days | Low |
| 5.5.4 | Add `renovate` or `dependabot` for automatic dependency updates | 0.5 hours | Medium |

**Phase 5 Exit Criteria:**
- Running on PostgreSQL behind Nginx with SSL
- Full CI/CD pipeline with automated deployments
- Sentry tracking all production errors
- Multi-tenant architecture supports multiple restaurants

---

## Summary Roadmap

```
Phase 1 — Stabilize         [0–2 weeks]
  ✦ Security: helmet, rate limit, zod validation
  ✦ Reliability: structured logging, /health check
  ✦ Tests: vitest (fuzzy matching), supertest (API routes), CI setup
  ✦ Quick UX: dietary tag filters surfaced in UI

Phase 2 — Strengthen        [2–6 weeks]
  ✦ AI: Migrate to Claude Sonnet/Opus
  ✦ Orders: Replace fuzzy matching with Claude tool/function calling
  ✦ DB: Add migration tool (drizzle-orm / knex)
  ✦ Tests: E2E Playwright, frontend component tests

Phase 3 — Enrich            [6–12 weeks]
  ✦ Multi-modal: image upload for menu queries
  ✦ Smarter recs: session history + time-of-day + popularity
  ✦ Reservations: chat-based booking with date/time parsing
  ✦ QR Codes: table-based session linking
  ✦ Nutritional & allergen data
  ✦ Multi-language support

Phase 4 — Operate           [3–6 months]
  ✦ Admin Dashboard: menu management + order view + analytics
  ✦ Kitchen Display: WebSocket real-time order tickets
  ✦ Payments: Stripe integration in order flow
  ✦ Auth: JWT for staff/admin, table PIN for customers
  ✦ UX Polish: skeletons, toasts, dark mode, mobile, a11y

Phase 5 — Scale             [6–12 months]
  ✦ PostgreSQL + Docker + Nginx + SSL
  ✦ Sentry + Prometheus + Grafana observability
  ✦ Multi-restaurant / SaaS architecture
  ✦ Voice interface
  ✦ Automated cloud deployments
```

---

## Prioritization Matrix

| Feature | Impact | Effort | Phase | Priority |
|---|---|---|---|---|
| Zod validation + Helmet + Rate limiting | High | Low | 1 | P0 |
| Conversation history to SQLite | High | Low | 1 | P0 |
| Vitest for fuzzy matching | High | Low | 1 | P0 |
| Switch to Claude | Very High | Medium | 2 | P0 |
| Function calling for orders | Very High | Medium | 2 | P0 |
| E2E Playwright tests | High | Medium | 2 | P1 |
| Multi-modal (image upload) | High | Medium | 3 | P1 |
| Personalized recommendations | High | Medium | 3 | P1 |
| Reservation management | High | Medium | 3 | P1 |
| QR code / table system | High | Low | 3 | P1 |
| Admin dashboard | Very High | High | 4 | P1 |
| Kitchen WebSocket display | Very High | High | 4 | P1 |
| Stripe payment integration | Very High | High | 4 | P1 |
| Auth (JWT + table PIN) | Very High | High | 4 | P1 |
| PostgreSQL + Docker + CI/CD | Very High | Medium | 5 | P2 |
| Multi-tenant SaaS | Very High | Very High | 5 | P2 |
| Voice interface | Medium | High | 5 | P3 |
| Dark mode | Low | Medium | 4 | P3 |

---

*This document replaces `future improvements.txt` and should be updated as each phase is completed.*
