# Backend Documentation

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [LangGraph Workflow](#langgraph-workflow)
- [Services](#services)
- [Middleware](#middleware)
- [Seed Data](#seed-data)
- [Scripts](#scripts)

---

## Overview

The backend is a Node.js/Express server written in TypeScript that powers an AI-driven restaurant assistant. It uses **LangGraph** (LangChain's orchestration framework) to classify user intents and route conversations through specialized nodes — menu Q&A, recommendations, and order management. The AI backbone is **Google Gemini 2.0 Flash**, with **ChromaDB** providing vector similarity search over menu data and **SQLite** handling persistent storage for menu items and orders.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **Node.js + TypeScript** | Runtime & language |
| **Express.js** (^4.21.0) | HTTP framework |
| **LangGraph** (^0.2.40) | Agentic workflow orchestration |
| **LangChain Core** (^0.3.30) | AI framework primitives |
| **Google Gemini 2.0 Flash** | Large language model |
| **Google text-embedding-004** | Text embeddings |
| **ChromaDB** (^1.9.2) | Vector database (HTTP client) |
| **better-sqlite3** | SQLite database driver |
| **Multer** (^1.4.5-lts.1) | File upload handling |
| **pdf-parse** (^1.1.1) | PDF text extraction |
| **dotenv** (^16.4.7) | Environment configuration |
| **tsx** | TypeScript execution (dev) |
| **nodemon** | Hot-reload (dev) |

---

## Project Structure

```
backend/
├── src/
│   ├── index.ts                    # Server entry point
│   ├── config/
│   │   ├── env.ts                  # Environment variables & config
│   │   ├── database.ts             # SQLite initialization & schema
│   │   └── chromadb.ts             # ChromaDB client setup
│   ├── graph/
│   │   ├── graph.ts                # Main LangGraph workflow
│   │   ├── state.ts                # Graph state definition
│   │   └── nodes/
│   │       ├── router.node.ts      # Intent classification node
│   │       ├── menuqa.node.ts      # Menu Q&A node
│   │       ├── recommendation.node.ts  # Recommendation node
│   │       └── ordermanager.node.ts    # Order processing node
│   ├── routes/
│   │   ├── chat.routes.ts          # Chat endpoints
│   │   ├── menu.routes.ts          # Menu endpoints
│   │   └── order.routes.ts         # Order endpoints
│   ├── models/
│   │   ├── chat.model.ts           # Chat interfaces
│   │   ├── menu.model.ts           # Menu interfaces
│   │   └── order.model.ts          # Order interfaces
│   ├── services/
│   │   ├── llm.service.ts          # LLM & embeddings initialization
│   │   ├── menu.service.ts         # Menu database queries
│   │   ├── order.service.ts        # Order management logic
│   │   ├── pdf.service.ts          # PDF extraction & chunking
│   │   └── vectorstore.service.ts  # ChromaDB operations
│   ├── middleware/
│   │   ├── errorHandler.ts         # Global error middleware
│   │   └── upload.ts               # Multer configuration
│   ├── types/
│   │   └── pdf-parse.d.ts          # Type declarations
│   └── seed/
│       ├── seedMenu.ts             # Seed runner
│       └── sample-menu-data.ts     # 26 sample menu items
├── data/
│   ├── uploads/                    # PDF upload storage
│   └── restaurant.db               # SQLite database file
├── package.json
├── tsconfig.json
├── nodemon.json
└── .env.example
```

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- Docker (for ChromaDB)
- Google API key (Gemini access)

### Installation

```bash
# 1. Navigate to backend
cd backend

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

# 4. Start ChromaDB (from project root)
docker compose up -d

# 5. Seed the database with sample menu items
npm run seed

# 6. Start development server
npm run dev
```

The server starts on `http://localhost:3001`.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `GOOGLE_API_KEY` | *(required)* | Google AI API key for Gemini & embeddings |
| `CHROMA_URL` | `http://localhost:8000` | ChromaDB server URL |
| `PORT` | `3001` | Server port |
| `DB_PATH` | `./data/restaurant.db` | SQLite database file path |

Defined in `src/config/env.ts` and loaded via `dotenv`.

---

## Database Schema

SQLite is initialized in `src/config/database.ts`. Three tables are created on startup:

### `menu_items`

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER (PK, auto) | Unique identifier |
| `name` | TEXT (NOT NULL) | Item name |
| `description` | TEXT | Item description |
| `price` | REAL (NOT NULL) | Price in USD |
| `category` | TEXT (NOT NULL) | One of: `appetizer`, `main`, `dessert`, `beverage`, `special` |
| `dietary_tags` | TEXT | JSON array (e.g. `["vegetarian", "gluten-free"]`) |
| `available` | INTEGER | Boolean (1 = available, 0 = unavailable) |
| `created_at` | DATETIME | Auto-set to current timestamp |

### `orders`

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER (PK, auto) | Unique identifier |
| `session_id` | TEXT (NOT NULL) | User session identifier (indexed) |
| `status` | TEXT | One of: `active`, `confirmed`, `cancelled` |
| `total` | REAL | Order total (auto-calculated) |
| `created_at` | DATETIME | Auto-set to current timestamp |
| `updated_at` | DATETIME | Auto-set to current timestamp |

### `order_items`

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER (PK, auto) | Unique identifier |
| `order_id` | INTEGER (FK → orders) | Parent order |
| `menu_item_id` | INTEGER (FK → menu_items) | Referenced menu item |
| `item_name` | TEXT (NOT NULL) | Item name (denormalized) |
| `quantity` | INTEGER | Number of items |
| `unit_price` | REAL (NOT NULL) | Price per unit |
| `special_instructions` | TEXT | Special preparation notes |
| `created_at` | DATETIME | Auto-set to current timestamp |

---

## API Reference

### Health Check

```
GET /api/health
```

Returns server health status.

---

### Chat

#### Send Message

```
POST /api/chat
```

**Request Body:**
```json
{
  "message": "What vegetarian options do you have?",
  "session_id": "session_1707000000000_abc123"
}
```

**Standard Response** (`Accept: application/json`):
```json
{
  "response": "We have several vegetarian options...",
  "intent": "menu_query",
  "order_update": null
}
```

**Streaming Response** (`Accept: text/event-stream`):

Returns Server-Sent Events (SSE):
```
data: {"chunk": "We have "}
data: {"chunk": "several "}
data: {"chunk": "vegetarian options..."}
data: {"done": true, "intent": "menu_query", "order_update": null}
```

**Possible `intent` values:** `menu_query`, `recommendation`, `order`, `general`

**`order_update` object** (when intent is `order`):
```json
{
  "action": "add_item",
  "items": [{"name": "Margherita Pizza", "quantity": 2}],
  "total": 27.98,
  "status": "active"
}
```

---

### Menu

#### Get Menu Items

```
GET /api/menu
GET /api/menu?category=appetizer
```

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Bruschetta",
      "description": "Toasted bread topped with...",
      "price": 8.99,
      "category": "appetizer",
      "dietary_tags": "[\"vegetarian\"]",
      "available": 1,
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  ],
  "categories": ["appetizer", "main", "dessert", "beverage", "special"]
}
```

#### Get Categories

```
GET /api/menu/categories
```

**Response:**
```json
{
  "categories": ["appetizer", "main", "dessert", "beverage", "special"]
}
```

#### Upload Menu PDF

```
POST /api/menu/upload
Content-Type: multipart/form-data
```

**Form Fields:**
- `file` — PDF file (max 10MB)

**Response:**
```json
{
  "message": "Menu PDF processed successfully",
  "chunks": 12,
  "filename": "menu.pdf"
}
```

The PDF is extracted, split into chunks (500 chars, 50 overlap), and indexed into ChromaDB for vector search.

---

### Orders

#### Get Active Order

```
GET /api/orders?session_id=session_123
```

**Response:**
```json
{
  "order": {
    "id": 1,
    "session_id": "session_123",
    "status": "active",
    "total": 27.98,
    "created_at": "...",
    "updated_at": "...",
    "items": [
      {
        "id": 1,
        "order_id": 1,
        "menu_item_id": 5,
        "item_name": "Margherita Pizza",
        "quantity": 2,
        "unit_price": 13.99,
        "special_instructions": null,
        "created_at": "..."
      }
    ]
  }
}
```

Returns `{ "order": null }` if no active order exists.

#### Get Order History

```
GET /api/orders/history?session_id=session_123
```

**Response:**
```json
{
  "orders": [
    {
      "id": 1,
      "session_id": "session_123",
      "status": "confirmed",
      "total": 27.98,
      "items": [...]
    }
  ]
}
```

---

## LangGraph Workflow

The core AI logic is built as a LangGraph state machine defined in `src/graph/`.

### State Definition (`state.ts`)

```typescript
interface RestaurantState {
  userMessage: string;         // Current user input
  messages: BaseMessage[];     // Conversation history
  intent: string;              // Classified intent
  sessionId: string;           // User session ID
  retrievedDocs: Document[];   // Vector search results
  response: string;            // Final response text
  orderUpdate: object | null;  // Order modification details
}
```

### Graph Flow (`graph.ts`)

```
START
  │
  ▼
┌─────────────┐
│ Router Node │  ← Classifies user intent via LLM
└─────┬───────┘
      │
      ├── menu_query ──────► MenuQA Node ──────────► END
      │
      ├── recommendation ──► Recommendation Node ──► END
      │
      ├── order ───────────► OrderManager Node ────► END
      │
      └── general ─────────► General Response ─────► END
```

### Node Descriptions

#### Router Node (`router.node.ts`)

Classifies the user's message into one of four intents using an LLM prompt:

| Intent | Triggers |
|---|---|
| `menu_query` | Questions about menu items, prices, ingredients, dietary info |
| `recommendation` | Requests for suggestions or "what should I order?" |
| `order` | Adding, removing, modifying, viewing, confirming, or cancelling orders |
| `general` | Greetings, thanks, off-topic, everything else |

Includes recent conversation history for contextual classification.

#### MenuQA Node (`menuqa.node.ts`)

1. Performs vector similarity search on ChromaDB (retrieves top 4 documents)
2. Passes retrieved context + user question to Gemini
3. Generates an informative response about menu items
4. Falls back gracefully if ChromaDB is unavailable

#### Recommendation Node (`recommendation.node.ts`)

1. Performs vector search for preference-matching (retrieves top 6 documents)
2. Falls back to `getAllMenuItems()` from SQLite if ChromaDB is unavailable
3. LLM suggests 2-3 dishes with appetizing descriptions
4. Considers dietary requirements and conversation history

#### OrderManager Node (`ordermanager.node.ts`)

1. Extracts order actions from natural language via LLM JSON parsing
2. Supports 6 actions:

| Action | Description |
|---|---|
| `add_item` | Add items to order (fuzzy name matching) |
| `remove_item` | Remove items from order |
| `update_quantity` | Change item quantity |
| `view_order` | Display current order |
| `confirm_order` | Finalize order (status → confirmed) |
| `cancel_order` | Cancel order (status → cancelled) |

3. Uses intelligent fuzzy matching: tries exact match → word-based containment → partial match
4. Returns `orderUpdate` object for frontend cart synchronization

---

## Services

### LLM Service (`llm.service.ts`)

Initializes the AI models:

- **Chat Model:** `ChatGoogleGenerativeAI` — Gemini 2.0 Flash
  - Temperature: `0.3` (deterministic, focused responses)
  - Max output tokens: `1024`
- **Embeddings:** `GoogleGenerativeAIEmbeddings` — `text-embedding-004`

### Menu Service (`menu.service.ts`)

Database operations for menu items:

| Method | Description |
|---|---|
| `getAllMenuItems()` | Fetch all available items |
| `getMenuItemsByCategory(category)` | Filter by category |
| `getMenuItemById(id)` | Single item lookup |
| `searchMenuItems(query)` | Full-text search (name + description) |
| `createMenuItem(item)` | Insert new item |
| `getMenuCategories()` | Get distinct categories |

### Order Service (`order.service.ts`)

Order lifecycle management:

| Method | Description |
|---|---|
| `getOrCreateActiveOrder(sessionId)` | Get or create an active order for a session |
| `addItemToOrder(orderId, menuItemId, quantity, instructions)` | Add item or increment if exists |
| `removeItemFromOrder(orderId, itemName)` | Remove item by name |
| `updateItemQuantity(orderId, itemName, quantity)` | Update quantity (removes if 0) |
| `getOrderWithItems(orderId)` | Get order with all items |
| `confirmOrder(orderId)` | Set status to `confirmed` |
| `cancelOrder(orderId)` | Set status to `cancelled` |
| `getOrderHistory(sessionId)` | Get all orders for a session |
| `recalculateTotal(orderId)` | Sum up item totals and update order |

### PDF Service (`pdf.service.ts`)

| Method | Description |
|---|---|
| `extractTextFromPDF(buffer)` | Parse raw text from PDF buffer |
| `pdfToDocuments(buffer)` | Split PDF into LangChain Documents (500-char chunks, 50-char overlap) |

### Vector Store Service (`vectorstore.service.ts`)

ChromaDB integration:

| Method | Description |
|---|---|
| `ingestDocuments(documents)` | Store document embeddings in ChromaDB |
| `similaritySearch(query, k)` | Find k most similar documents |
| `getRetriever()` | Get LangChain-compatible retriever |

Collection name: `"restaurant_menu"`

---

## Middleware

### Error Handler (`errorHandler.ts`)

Global Express error middleware:
- Catches all unhandled errors
- Detects Google API key errors and returns helpful messages
- Returns environment-specific error details (stack trace in development)

### Upload Middleware (`upload.ts`)

Multer configuration for file uploads:
- **Storage:** Memory (buffer)
- **Max file size:** 10MB
- **Allowed types:** PDF only (`application/pdf`)
- Rejects non-PDF files with a descriptive error

---

## Seed Data

Run `npm run seed` to populate the database with 26 sample menu items:

| Category | Items | Price Range |
|---|---|---|
| Appetizer (4) | Bruschetta, Calamari, Spinach Dip, Thai Satay | $7.49 - $10.99 |
| Main (9) | Pizzas, Salmon, Chicken Parmesan, Pad Thai, Risotto, Burrito Bowl, etc. | $12.99 - $22.99 |
| Dessert (4) | Tiramisu, Lava Cake, Panna Cotta, Cheesecake | $7.99 - $9.99 |
| Beverage (4) | Lemonade, Mango Lassi, Espresso, Thai Iced Tea | $3.49 - $5.99 |
| Special (2) | Truffle Pasta, Lobster Thermidor | $24.99 - $34.99 |

Each item includes dietary tags (vegetarian, vegan, gluten-free, spicy) where applicable.

---

## Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start development server with hot-reload (nodemon + tsx) |
| `build` | `npm run build` | Compile TypeScript to `dist/` |
| `start` | `npm start` | Run compiled production server |
| `seed` | `npm run seed` | Seed database with sample menu data |

---

## CORS Configuration

The server allows cross-origin requests from:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (alternative dev server)

---

## Data Flow Examples

### Order Placement

```
User: "Add 2 Margherita Pizzas"
  │
  ▼
POST /api/chat {message, session_id}
  │
  ▼
Router Node → intent: "order"
  │
  ▼
OrderManager Node
  ├── LLM extracts: {action: "add_item", item: "Margherita Pizza", quantity: 2}
  ├── Fuzzy matches "Margherita Pizza" in menu_items table
  ├── order.service.addItemToOrder()
  └── recalculateTotal()
  │
  ▼
Response: {
  response: "Added 2 Margherita Pizzas to your order!",
  intent: "order",
  order_update: {action: "add_item", total: 27.98, status: "active"}
}
```

### Menu Query

```
User: "What vegetarian options do you have?"
  │
  ▼
Router Node → intent: "menu_query"
  │
  ▼
MenuQA Node
  ├── ChromaDB similarity search for "vegetarian options"
  ├── Retrieves top 4 matching menu documents
  └── LLM generates response from context
  │
  ▼
Response: {
  response: "We have several vegetarian options including...",
  intent: "menu_query"
}
```
