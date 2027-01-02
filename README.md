# GigHub

A freelance marketplace with AI built in. Freelancers turn rough notes into polished listings
with an AI assistant, and clients search in plain language, finding services by meaning,
not just keywords.

**Live demo:** https://gighub-0cud.onrender.com
*(Hosted on a free plan: the first visit after a quiet period takes about a minute to wake up.)*

**Demo accounts**
- Freelancer: demo-freelancer@example.com / DemoPass123!
- Client: demo-client@example.com / DemoPass123!

## Features

- **AI listing assistant:** rough notes become a structured listing (title, description,
  category, ZAR price range) using Gemini structured output. The AI's output is validated like
  any user input before the freelancer reviews and publishes it.
- **Semantic search:** listings are embedded with Gemini and stored in PostgreSQL with pgvector.
  Searches match by meaning using cosine distance, with a tuned relevance threshold and a
  keyword fallback if the AI is unavailable.
- **Orders with a state machine:** clients order, freelancers accept, decline and complete,
  and only valid status changes are allowed (unit tested).
- **Reviews and ratings:** one review per completed order, enforced by a database constraint.
- **Role-based access:** JWT authentication with ASP.NET Core Identity, freelancer and client
  roles, and ownership checks on every change.

## Tech stack

- **Backend:** ASP.NET Core (.NET 10), Entity Framework Core, PostgreSQL + pgvector
- **Frontend:** React, TypeScript, Vite, TanStack Query, React Router
- **AI:** Google Gemini (structured output and embeddings)
- **Testing:** xUnit
- **Deployment:** Docker (multi-stage build), Render, Neon

## Design decisions

- **Embeddings are created by a background worker**, so saving a listing never waits on (or
  fails because of) the AI service.
- **Search relevance threshold** was chosen by measuring cosine distances for relevant and
  unrelated queries, and is configurable.
- **Graceful degradation:** if the AI is unavailable, the assistant reports it clearly, listings
  can still be written manually, and search falls back to keyword matching.
- **Rate limiting** protects the AI endpoints from overuse.

## Running locally

1. Start PostgreSQL: `docker compose up -d`
2. Set secrets:
   `dotnet user-secrets set "Jwt:Key" "<random 48+ chars>" --project GigHub.Api`
   `dotnet user-secrets set "Gemini:ApiKey" "<your key>" --project GigHub.Api`
3. Apply migrations: `dotnet ef database update --project GigHub.Api`
4. Run the API: `dotnet run --project GigHub.Api`
5. Run the frontend: `cd client && npm install && npm run dev`