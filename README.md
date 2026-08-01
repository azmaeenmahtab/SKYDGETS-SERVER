# SKYDGETS — API

The backend/API for **SKYDGETS**, a marketplace for genuine, quality-checked gadgets imported from abroad, with two agentic AI features at its core: an AI-powered listing pipeline and a tool-calling shopping assistant.

Built as a layered Express + TypeScript service on top of MongoDB (native driver, no ODM), designed for a single-seller storefront with room to grow.

The client/frontend lives in a separate repository ([link here]).

---

## ✨ AI Features (What Makes This "Agentic")

Both features here are **multi-step agent pipelines**, not single prompt-completion calls — the model reasons, calls tools, and acts on real data from this database.

### 🧠 AI Smart Listing Assistant
`POST /api/v1/ai-listing/drafts` runs a 5-step pipeline:
1. **Vision analysis** (Gemini multimodal) — identifies the device and confirms it shows no visible defects as a pre-shipment quality check step
2. **Category classification** — matches the item to one of the store's real seeded categories and pre-fills category-specific attributes
3. **Copy generation** — writes a title and description focused on specs, features, and authenticity, grounded in what was actually detected
4. **Price suggestion** — queries this database for comparable listings in the same category and proposes a price range (or honestly reports "not enough data" rather than guessing)
5. **Human review** — every field is editable before an admin approves it into a real product, reusing the exact same product-creation logic a manual listing would use

### 💬 AI Chat Assistant
`POST /api/v1/chat/sessions/:id/messages` — a tool-calling agent loop (Gemini function calling) with three tools that hit real services, not mocked data:
- `search_products` — live catalog search
- `check_order_status` — ownership-checked order lookup (won't return another user's order)
- `recommend_products` — budget/use-case-aware product suggestions
Responses stream token-by-token over Server-Sent Events, with AI-generated follow-up question suggestions after each turn.

---

## 🧱 Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js + Express |
| Language | TypeScript |
| Database | MongoDB (native driver — no Mongoose) |
| Auth | JWT verification via JWKS (session issuance handled by Better Auth on the frontend) |
| AI | Gemini API (vision + text + function calling) |
| Media | Cloudinary |
| Deployment | Vercel serverless functions |

---

## 🏗️ Architecture

Strict layering, enforced top to bottom — a controller never touches a repository directly, and a service never touches `req`/`res`:

```
routes → controllers → services → repositories → MongoDB
```

```
src/
├── config/          # env validation, DB singleton, Cloudinary
├── middlewares/      # JWT verification, admin gating, error handling, rate limiting
├── routes/           # one file per resource
├── controllers/      # request/response shaping only
├── services/          # business logic — including the two AI agent pipelines
│   ├── gemini.service.ts          # the only file that imports the Gemini SDK
│   ├── listing-agent.service.ts   # the 5-step listing pipeline
│   ├── chat-agent.service.ts      # the tool-calling loop
│   └── pricing.service.ts          # comparable-price lookup for the listing assistant
├── repositories/      # the ONLY place raw db.collection() calls happen
├── validators/        # zod schemas
├── types/             # shared TypeScript interfaces
└── utils/             # ApiError, asyncHandler, slugify
```

---

## 🗄️ Data Model (highlights)

Collections: `users`, `categories` (hierarchical, each with a dynamic `attributeSchema` so phones, monitors, and hand fans can all have different filterable specs), `products`, `carts`, `orders` (with a full status timeline and stock-safe atomic decrements), `reviews` (verified-purchase gated), `ai_listing_drafts`, `chat_sessions` / `chat_messages`.

---

## 🚀 Getting Started

```bash
git clone <this-repo-url>
cd skydgets-api
npm install
```

Create `.env` from the template below:

```bash
PORT=5000
MONGODB_URI=<your MongoDB connection string>
FRONTEND_URL=http://localhost:3000
AUTH_SERVER_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=<your value>
CLOUDINARY_API_KEY=<your value>
CLOUDINARY_API_SECRET=<your value>
GEMINI_API_KEY=<your value>
```

Seed the category tree (run once):
```bash
npx tsx scripts/seed-categories.ts
```

Run the dev server:
```bash
npm run dev
```

API available at `http://localhost:5000/api/v1` — check `GET /api/v1/health` first to confirm the DB connection is live.

---

## 🔐 Auth Note

This API does **not** issue sessions or handle login — that's Better Auth's job, running in the frontend app. This service only **verifies** JWTs against the frontend's JWKS endpoint (`AUTH_SERVER_URL`) and enforces role-based access (`verifyJWT` + `requireAdmin`) on protected routes.

---

## 🔗 Related

- **Client/frontend repo:** [link here]
- **Live API:** [link here once deployed]

---

## 📄 License

This project was built as a full-stack + agentic AI web development assignment, and now doubles as a real product. All rights reserved by the author.
