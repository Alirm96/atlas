# AI Artistic Atlas

A web application for producing systematic visual-narrative atlases through AI-assisted variant testing. Decomposes regions into **anchors** (visual nodes like landmarks or motifs), systematically explored across artistic dimensions via a 6-phase production pipeline.

## Tech Stack

**Backend:** TypeScript, NestJS, TypeORM, PostgreSQL
**Frontend:** React, TypeScript, TanStack Query
**AI Integration:** Text AI (prompt generation) + Image AI (image generation)

## Key Documentation

- **[Production Pipeline](docs/concept/pipeline.md)** - 6-phase anchor workflow
- **[System Architecture](docs/architecture/system-architecture.md)** - Technical overview
- **[Development Guide](CLAUDE.md)** - TDD practices, tech stack details

## Development Setup

```bash
# Backend
cd backend
npm install
npm run start:dev

# Frontend
cd frontend
npm install
npm start
```

## Current Status

**Phase:** Documentation complete, ready for implementation
**Next:** Backend foundation (database schema, NestJS modules)

See [roadmap.md](docs/roadmap.md) for detailed progress.
