# Frontend Documentation

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Pages & Routing](#pages--routing)
- [Components](#components)
- [Custom Hooks](#custom-hooks)
- [API Layer](#api-layer)
- [TypeScript Types](#typescript-types)
- [Session Management](#session-management)
- [Data Flow](#data-flow)
- [Styling](#styling)
- [Scripts](#scripts)

---

## Overview

The frontend is a React 19 single-page application written in TypeScript, built with Vite. It provides the user interface for **La Maison Gourmet** — an AI-powered restaurant assistant. Users can chat with the AI assistant in natural language, browse the menu, upload a PDF menu, and track their orders. All state is managed through custom React hooks that communicate with the backend via a typed API layer.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **React 19** (^19.2.0) | UI framework |
| **TypeScript** (~5.9.3) | Type safety |
| **Vite** (^7.3.1) | Build tool & dev server |
| **React Router DOM** (^7.13.0) | Client-side routing |
| **React Markdown** (^10.1.0) | Markdown rendering in chat |
| **Lucide React** (^0.564.0) | Icon library |
| **ESLint** (^9.39.1) | Code linting |

---

## Project Structure

```
frontend/
├── src/
│   ├── App.tsx                     # Root component — page composition & routing
│   ├── main.tsx                    # React entry point
│   ├── api/
│   │   ├── client.ts               # Base fetch utilities (GET, POST, FormData)
│   │   ├── chat.api.ts             # Chat API functions (JSON & SSE streaming)
│   │   ├── menu.api.ts             # Menu API functions
│   │   └── order.api.ts            # Order API functions
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatWindow.tsx      # Chat container with message list
│   │   │   ├── ChatInput.tsx       # Message input form
│   │   │   ├── MessageBubble.tsx   # Individual message component
│   │   │   └── StreamingIndicator.tsx  # Animated loading dots
│   │   ├── menu/
│   │   │   ├── MenuBrowser.tsx     # Menu grid with category filter
│   │   │   ├── MenuItemCard.tsx    # Single menu item card
│   │   │   └── MenuUpload.tsx      # PDF upload interface
│   │   ├── order/
│   │   │   ├── OrderCart.tsx       # Active order sidebar
│   │   │   └── OrderHistory.tsx    # Past orders list
│   │   └── layout/
│   │       └── Header.tsx          # Navigation header
│   ├── hooks/
│   │   ├── useChat.ts              # Chat state & message handling
│   │   ├── useMenu.ts              # Menu fetch & category filtering
│   │   └── useOrders.ts            # Order fetch & refresh
│   ├── types/
│   │   ├── chat.types.ts           # Message, ChatResponse interfaces
│   │   ├── menu.types.ts           # MenuItem, MenuResponse interfaces
│   │   └── order.types.ts          # Order, OrderItem interfaces
│   └── styles/
│       └── globals.css             # Global styles (~800 lines)
├── index.html                      # HTML entry point
├── vite.config.ts                  # Vite config with dev proxy
├── tsconfig.json                   # Root TypeScript config
├── tsconfig.app.json               # App-specific TypeScript config
├── eslint.config.js                # ESLint configuration
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- Backend server running on `http://localhost:3001`

### Installation

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

The app starts on `http://localhost:5173`.

> The Vite dev server proxies all `/api/*` requests to `http://localhost:3001`, so no CORS configuration is needed during development.

---

## Pages & Routing

Routing is handled by React Router DOM with three top-level routes defined in `App.tsx`.

| Route | Component | Description |
|---|---|---|
| `/` | `ChatPage` | Chat interface + order cart sidebar |
| `/menu` | `MenuPage` | Menu browser + PDF upload |
| `/orders` | `OrderPage` | Order history list |

### Route Components (`App.tsx`)

#### `ChatPage`

Composes `ChatWindow` and `OrderCart` side by side. Uses `useChat` and `useOrders` hooks. Listens for `lastOrderUpdate` from chat responses and triggers `refreshOrder()` automatically to keep the cart in sync.

```
ChatPage
├── ChatWindow  (useChat hook)
└── OrderCart   (useOrders hook)
```

#### `MenuPage`

Composes `MenuUpload` and `MenuBrowser`. Uses `useMenu` and `useChat` hooks. The "Add to Order" button in menu cards sends a natural-language message through the chat (`"Add {itemName} to my order"`).

```
MenuPage
├── MenuUpload
└── MenuBrowser (useMenu hook)
```

#### `OrderPage`

Reads `session_id` from localStorage and renders `OrderHistory` with the full order list.

---

## Components

### Layout

#### `Header` (`components/layout/Header.tsx`)

Top navigation bar displayed on all pages.

- **Brand:** Displays "La Maison Gourmet" and "Smart Restaurant Assistant"
- **Navigation:** Three icon + label links (Chat, Menu, Orders)
- **Active state:** Highlights the current route using `useLocation()`

| Icon | Label | Route |
|---|---|---|
| `MessageSquare` | Chat | `/` |
| `UtensilsCrossed` | Menu | `/menu` |
| `ClipboardList` | Orders | `/orders` |

---

### Chat Components

#### `ChatWindow` (`components/chat/ChatWindow.tsx`)

Main chat container. Manages the message list and auto-scrolls to the latest message.

**Props:**

| Prop | Type | Description |
|---|---|---|
| `messages` | `Message[]` | Array of chat messages |
| `isLoading` | `boolean` | Whether a response is pending |
| `onSend` | `(msg: string) => void` | Callback to send a message |
| `onClear` | `() => void` | Callback to clear chat history |

**Features:**
- Auto-scrolls to the latest message via `useRef` + `scrollIntoView`
- Welcome screen with 4 quick-start suggestion buttons when no messages exist
- Shows a trash icon button to clear chat (only when messages exist)
- Renders `StreamingIndicator` while `isLoading` is true

**Quick-start suggestions:**
- "What's on the menu?"
- "Suggest something spicy"
- "What vegetarian options do you have?"
- "I'd like to place an order"

#### `ChatInput` (`components/chat/ChatInput.tsx`)

Message input form with send button.

**Props:**

| Prop | Type | Description |
|---|---|---|
| `onSend` | `(msg: string) => void` | Sends the typed message |
| `disabled` | `boolean` | Disables input while loading |

#### `MessageBubble` (`components/chat/MessageBubble.tsx`)

Renders a single chat message. User messages appear on the right; assistant messages on the left. Assistant messages are rendered as Markdown using `react-markdown`.

#### `StreamingIndicator` (`components/chat/StreamingIndicator.tsx`)

Animated three-dot indicator shown while waiting for a response.

**Props:**

| Prop | Type | Description |
|---|---|---|
| `visible` | `boolean` | Whether to show the indicator |

---

### Menu Components

#### `MenuBrowser` (`components/menu/MenuBrowser.tsx`)

Menu grid with category filter tabs.

**Props:**

| Prop | Type | Description |
|---|---|---|
| `items` | `MenuItem[]` | Filtered menu items to display |
| `categories` | `string[]` | Available category names |
| `selectedCategory` | `string` | Currently active category |
| `onSelectCategory` | `(cat: string) => void` | Category filter callback |
| `onAddToOrder` | `(name: string) => void` | Add item to order callback |
| `isLoading` | `boolean` | Loading state |

**Features:**
- "All" category tab always shown first
- Category tabs derived from backend response
- Renders a `MenuItemCard` for each item

#### `MenuItemCard` (`components/menu/MenuItemCard.tsx`)

Card display for a single menu item. Shows name, description, price, category badge, and dietary tags. Includes an "Add to Order" button.

#### `MenuUpload` (`components/menu/MenuUpload.tsx`)

PDF file upload interface for ingesting custom menu data into ChromaDB.

**Features:**
- File input restricted to PDF files
- Calls `uploadMenuPDF()` from the menu API
- Shows upload status and chunk count on success

---

### Order Components

#### `OrderCart` (`components/order/OrderCart.tsx`)

Sidebar panel showing the current active order.

**Props:**

| Prop | Type | Description |
|---|---|---|
| `order` | `Order \| null` | Current active order |
| `isLoading` | `boolean` | Loading state |
| `onChatAction` | `(msg: string) => void` | Send a chat action callback |

**Features:**
- Lists all order items with quantity and price
- Displays running total
- Quick action buttons that send chat messages (e.g., "Confirm my order", "Cancel my order")
- Shows empty state when no active order exists

#### `OrderHistory` (`components/order/OrderHistory.tsx`)

Full-page list of all past orders for the current session.

**Props:**

| Prop | Type | Description |
|---|---|---|
| `orders` | `Order[]` | Array of all orders |
| `onRefresh` | `() => void` | Refresh callback |

**Features:**
- Displays each order with status badge (`active` / `confirmed` / `cancelled`)
- Shows itemized list with quantities and prices
- Displays order total and timestamps
- Refresh button to re-fetch order history

---

## Custom Hooks

### `useChat` (`hooks/useChat.ts`)

Manages the entire chat conversation state.

**Returns:**

| Field | Type | Description |
|---|---|---|
| `messages` | `Message[]` | All messages in the conversation |
| `isLoading` | `boolean` | True while waiting for a response |
| `sendMessage` | `(text: string) => void` | Send a user message |
| `clearChat` | `() => void` | Clear all messages |
| `sessionId` | `string` | Current session ID (stable ref) |
| `lastOrderUpdate` | `ChatResponse["order_update"]` | Most recent order update from AI |

**Behavior:**
- Session ID is retrieved or created on first render (stored in localStorage)
- `sessionId` is stored in a `useRef` to prevent re-renders on change
- Appends user message immediately (optimistic UI)
- Appends AI response after API resolves
- Appends an error message if the API call fails
- `lastOrderUpdate` is set whenever the AI response includes an order modification — used by `ChatPage` to trigger cart refresh

---

### `useMenu` (`hooks/useMenu.ts`)

Fetches and filters menu items.

**Returns:**

| Field | Type | Description |
|---|---|---|
| `items` | `MenuItem[]` | Currently filtered items |
| `allItems` | `MenuItem[]` | All fetched items (unfiltered) |
| `categories` | `string[]` | Available category names |
| `selectedCategory` | `string` | Active filter (default: `"all"`) |
| `filterByCategory` | `(cat: string) => void` | Set category and re-fetch |
| `isLoading` | `boolean` | Fetch in progress |
| `error` | `string \| null` | Fetch error message |
| `refresh` | `() => void` | Re-fetch current menu |

**Behavior:**
- Fetches all menu items on mount via `useEffect`
- `filterByCategory("all")` fetches without a category query param
- Client-side filtering applied on top of the fetched items
- Categories list is populated from the backend response

---

### `useOrders` (`hooks/useOrders.ts`)

Fetches and manages order state for the current session.

**Parameters:**

| Param | Type | Description |
|---|---|---|
| `sessionId` | `string` | Session ID to scope orders |

**Returns:**

| Field | Type | Description |
|---|---|---|
| `currentOrder` | `Order \| null` | Active order for the session |
| `orderHistory` | `Order[]` | All past orders |
| `isLoading` | `boolean` | Fetch in progress |
| `refreshOrder` | `() => void` | Re-fetch the active order |
| `refreshHistory` | `() => void` | Re-fetch order history |

**Behavior:**
- Fetches the active order on mount via `useEffect`
- `refreshOrder` is called by `ChatPage` after every chat response that contains an `order_update`
- Silently ignores fetch errors (order may not exist yet)

---

## API Layer

All API calls go through `src/api/`. The base URL is `/api`, which Vite proxies to `http://localhost:3001` in development.

### `client.ts` — Base Fetch Utilities

Three generic fetch wrappers used by all API modules:

| Function | Method | Body | Usage |
|---|---|---|---|
| `apiGet<T>(path)` | GET | — | Fetch resources |
| `apiPost<T>(path, body)` | POST | JSON | Send JSON payloads |
| `apiPostFormData<T>(path, formData)` | POST | FormData | File uploads |

All functions throw an `Error` with the server's error message if the response is not OK.

---

### `chat.api.ts`

| Function | Description |
|---|---|
| `sendMessage(message, sessionId)` | POST `/api/chat` — returns `ChatResponse` |
| `sendMessageStream(message, sessionId, onChunk, onDone, onError)` | POST `/api/chat` with `Accept: text/event-stream` — reads SSE chunks |

**SSE Streaming (`sendMessageStream`):**

Sets `Accept: text/event-stream` header to request streaming. Reads the response body with `ReadableStream` / `TextDecoder`, parses `data: {...}` lines, and fires callbacks:

- `onChunk(data)` — called for each parsed JSON chunk
- `onDone()` — called when `[DONE]` sentinel or stream ends
- `onError(error)` — called on network or parse failure

---

### `menu.api.ts`

| Function | Signature | Description |
|---|---|---|
| `getMenuItems(category?)` | `Promise<MenuResponse>` | GET `/api/menu[?category=<cat>]` |
| `uploadMenuPDF(file)` | `Promise<{message, chunks, filename}>` | POST `/api/menu/upload` (FormData) |

---

### `order.api.ts`

| Function | Signature | Description |
|---|---|---|
| `getOrder(sessionId)` | `Promise<{order: Order \| null}>` | GET `/api/orders?session_id=<id>` |
| `getOrderHistory(sessionId)` | `Promise<{orders: Order[]}>` | GET `/api/orders/history?session_id=<id>` |

---

## TypeScript Types

### `chat.types.ts`

```typescript
interface Message {
  id: string;           // Unique ID (timestamp + random base36)
  role: "user" | "assistant";
  content: string;
  timestamp: string;    // ISO 8601
  isStreaming?: boolean;
}

interface ChatResponse {
  response: string;
  intent: string;       // "menu_query" | "recommendation" | "order" | "general"
  order_update?: {
    action: string;
    items?: Array<{ name: string; quantity: number; price: number }>;
    total?: number;
    status?: string;
  } | null;
}
```

### `menu.types.ts`

```typescript
interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;       // "appetizer" | "main" | "dessert" | "beverage" | "special"
  dietary_tags: string;   // JSON string, e.g. '["vegetarian", "gluten-free"]'
  available: number;      // 1 = available, 0 = unavailable
  created_at: string;
}

interface MenuResponse {
  items: MenuItem[];
  categories?: string[];
  category?: string;
}
```

### `order.types.ts`

```typescript
interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  item_name: string;
  quantity: number;
  unit_price: number;
  special_instructions: string;
  created_at: string;
}

interface Order {
  id: number;
  session_id: string;
  status: "active" | "confirmed" | "cancelled";
  total: number;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}
```

---

## Session Management

Sessions are managed entirely on the client side using `localStorage`.

- **Key:** `restaurant_session_id`
- **Format:** `session_<timestamp_base36><random_base36>` (e.g. `session_m5x2kabcd`)
- **Creation:** Generated once on first `useChat` render; persists across page refreshes
- **Usage:** Sent as `session_id` in all chat and order API calls

```typescript
// Generation logic in useChat.ts
function getSessionId(): string {
  let sessionId = localStorage.getItem("restaurant_session_id");
  if (!sessionId) {
    sessionId = "session_" + Date.now().toString(36) + Math.random().toString(36).slice(2);
    localStorage.setItem("restaurant_session_id", sessionId);
  }
  return sessionId;
}
```

The `sessionId` is stored in a `useRef` (not `useState`) inside `useChat` to prevent re-renders when it is first created.

---

## Data Flow

### Chat Message Flow

```
User types message
  │
  ▼
ChatInput.onSend(text)
  │
  ▼
useChat.sendMessage(text)
  ├── Appends user Message to state (optimistic)
  ├── Sets isLoading = true
  │
  ▼
chat.api.sendMessage(text, sessionId)
  │  POST /api/chat → Vite Proxy → http://localhost:3001/api/chat
  │
  ▼
ChatResponse { response, intent, order_update }
  │
  ▼
useChat
  ├── Appends assistant Message to state
  ├── Sets lastOrderUpdate (if order_update present)
  └── Sets isLoading = false
  │
  ▼
ChatPage.useEffect([lastOrderUpdate])
  └── useOrders.refreshOrder()  ← re-fetches active order
  │
  ▼
OrderCart re-renders with updated order
```

### Menu Add-to-Order Flow

```
MenuItemCard "Add to Order" button clicked
  │
  ▼
MenuPage.handleAddToOrder(itemName)
  │
  ▼
useChat.sendMessage(`Add ${itemName} to my order`)
  │  (follows same flow as Chat Message Flow above)
  │
  ▼
Backend OrderManager Node processes natural-language order
  │
  ▼
order_update returned → OrderCart refreshed
```

### Menu PDF Upload Flow

```
User selects PDF file in MenuUpload
  │
  ▼
menu.api.uploadMenuPDF(file)
  │  POST /api/menu/upload (FormData)
  │
  ▼
Backend extracts PDF → chunks → indexes in ChromaDB
  │
  ▼
Response: { message, chunks, filename }
  │
  ▼
MenuUpload shows success state
```

---

## Styling

All styles are in `src/styles/globals.css` (~800 lines). No CSS modules or CSS-in-JS library is used.

### Color Palette

| Variable / Value | Usage |
|---|---|
| `#e85d04` | Primary orange (buttons, active nav, accents) |
| `#f48c06` | Secondary orange (hover states) |
| `#1a1a2e` | Dark header background |
| `#f8f9fa` | Page background |
| `#ffffff` | Card / panel backgrounds |
| `#6c757d` | Secondary text, borders |

### Layout

- **App shell:** Flexbox column (`app` → `app-header` + `app-main`)
- **Chat page:** Side-by-side flexbox (`chat-window` + `OrderCart` sidebar)
- **Menu page:** Stacked (`MenuUpload` + `MenuBrowser` grid)
- **Responsive breakpoint:** `768px` — sidebar collapses, grid adjusts to fewer columns

### Key CSS Classes

| Class | Component | Description |
|---|---|---|
| `.app-header` | Header | Fixed top navigation bar |
| `.nav-link.active` | Header | Highlighted active tab |
| `.chat-window` | ChatWindow | Main chat panel |
| `.chat-messages` | ChatWindow | Scrollable message list |
| `.message-bubble` | MessageBubble | Individual message |
| `.message-bubble.user` | MessageBubble | Right-aligned, primary color |
| `.message-bubble.assistant` | MessageBubble | Left-aligned, light gray |
| `.streaming-indicator` | StreamingIndicator | Three animated dots |
| `.menu-grid` | MenuBrowser | CSS grid for menu cards |
| `.menu-item-card` | MenuItemCard | Individual item card |
| `.order-cart` | OrderCart | Sidebar order panel |
| `.category-tabs` | MenuBrowser | Horizontal scrollable filter tabs |

---

## Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start Vite dev server on port 5173 with HMR |
| `build` | `npm run build` | Type-check (`tsc -b`) then bundle to `dist/` |
| `preview` | `npm run preview` | Preview production build locally |
| `lint` | `npm run lint` | Run ESLint on all source files |
