# AI Artistic Atlas - Backend

NestJS backend API for the AI Artistic Atlas production pipeline.

## Quick Start

### Using Docker (Recommended)

```bash
# From project root
make dev

# View logs
make logs-backend

# Run migrations
make migrate

# Open shell in backend container
make shell-backend
```

### Manual Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your settings

# Run migrations
npm run migration:run

# Start development server
npm run start:dev
```

## Available Scripts

- `npm run start:dev` - Start development server with hot-reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:cov` - Generate coverage report
- `npm run lint` - Lint and fix code
- `npm run migration:generate -- -n MigrationName` - Generate migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert last migration

## Migrations

Migrations are located in `src/migrations/` and are run automatically in order:

1. **InitialSchema** - Create all core tables
2. **CreateIndexes** - Add performance indexes
3. **FullTextSearch** - Set up full-text search with triggers

### Running Migrations

```bash
# Using Docker
make migrate

# Or manually
npm run migration:run
```

### Creating New Migrations

```bash
# Using Docker
make migrate-generate NAME=AddNewField

# Or manually
npm run migration:generate -- -n AddNewField
```

## Project Structure

```
src/
├── anchors/           # Anchor management (primary work unit)
├── regions/           # Geographic/thematic groupings
├── sketches/          # Phase 2-3 generated images
├── variants/          # Phase 4-5 variant combinations
├── search/            # Full-text search service
├── common/            # Shared utilities
├── migrations/        # Database migrations
├── app.module.ts      # Root module
└── main.ts            # Application entry point
```

## Database Schema

See `docs/architecture/database-schema.md` for complete schema documentation.

**Core Entities:**
- **Region** - Geographic/thematic groupings (1-to-many with Anchors)
- **Anchor** - Primary work unit, 10-state progression (DRAFT → COMPLETE)
- **Sketch** - Generated images from phases 2-3 (rough + funnel rounds)
- **Variant** - Formalized combinations from variant matrix
- **PromptVersion** - Iteration history for high-quality generation

## API Endpoints

See `docs/architecture/api-design.md` for complete API documentation.

**Base URL:** `http://localhost:3000/api`

**Health Check:**
```bash
curl http://localhost:3000/api/health
```

**Example Endpoints:**
- `GET /api/regions` - List all regions
- `GET /api/anchors` - List anchors with filtering
- `POST /api/anchors/:id/advance-state` - Advance anchor state
- `GET /api/search?q=weathered+stone` - Full-text search

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=atlas
DB_PASSWORD=atlas_dev_password
DB_NAME=atlas_dev

# API
PORT=3000
NODE_ENV=development

# AI Services (configure later)
TEXT_AI_API_URL=
TEXT_AI_API_KEY=
IMAGE_AI_API_URL=
IMAGE_AI_API_KEY=
```

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:cov
```

## Development Guidelines

See `CLAUDE.md` in project root for:
- TDD practices (test-first for unit tests)
- Code organization patterns
- Testing pyramid guidance
- Git workflow

## Tech Stack

- **Framework:** NestJS 10
- **Language:** TypeScript 5
- **Database:** PostgreSQL 16
- **ORM:** TypeORM 0.3
- **Testing:** Jest
- **Validation:** class-validator, class-transformer
- **Code Quality:** ESLint, Prettier
