# System Architecture

**Status:** active
**Last Updated:** 2025-12-22
**Related:** @pipeline.md, @database-schema.md, @api-design.md

## Overview

AI Artistic Atlas is a three-tier web application implementing a production pipeline for systematic visual-narrative atlas creation. The system orchestrates AI-assisted variant testing through a workflow engine, managing anchor progression from concept to portfolio.

## Component Diagram

```
┌─────────────┐      ┌─────────────┐      ┌──────────────┐
│   Frontend  │◄────►│   Backend   │◄────►│  PostgreSQL  │
│   (React)   │      │  (NestJS)   │      │  (Database)  │
└─────────────┘      └─────────────┘      └──────────────┘
                            │
                            ▼
                     ┌─────────────┐
                     │ AI Services │
                     ├─────────────┤
                     │  Text AI    │ (Prompt generation)
                     │  Image AI   │ (Image generation)
                     └─────────────┘
```

## Layer Architecture

### Presentation Layer (Frontend)
**Technology:** React, TypeScript, TanStack Query

**Responsibilities:**
- Anchor/variant management interfaces
- Image galleries and selection UI
- Progressive funnel workflow interface
- Real-time prompt iteration UI
- Search and filtering

**Key Components:**
- Region/anchor CRUD forms
- Image gallery with selection
- Funnel round interfaces (4 rounds)
- Variant iteration workspace
- Portfolio selection view

### Business Logic Layer (Backend)
**Technology:** NestJS, TypeScript

**Responsibilities:**
- Workflow engine and state machine
- Anchor lifecycle management
- AI service orchestration
- Search indexing and queries
- Business rule enforcement

**Key Modules:**
- `RegionsModule` - Region management
- `AnchorsModule` - Anchor lifecycle + state machine
- `SketchesModule` - Phase 2-3 sketch generation/selection
- `VariantsModule` - Phase 4-5 variant iteration
- `SearchModule` - Full-text search
- `AiIntegrationModule` - Text AI + Image AI orchestration

### Data Layer
**Technology:** TypeORM, PostgreSQL

**Responsibilities:**
- Persistent storage
- Full-text search (PostgreSQL tsvector)
- Transactional integrity
- Relationship management

**Core Entities:** REGION, ANCHOR, SKETCH, VARIANT, PROMPT_VERSION

See @database-schema.md for complete schema.

## System Boundaries

### Internal (Managed by Application)
- Anchor state management
- Workflow progression logic
- Prompt iteration history
- User selections and notes
- Search indexing

### External (Third-Party Services)
- Text AI API (prompt generation)
- Image AI API (image generation)
- Image storage (file system or cloud storage)

## Key Design Decisions

**1. Anchor Independence**
- Each anchor progresses independently through states
- No dependencies between anchors
- Allows flexible, inspiration-driven work order

**2. State Machine Workflow**
- Explicit 10-state progression (DRAFT → COMPLETE)
- Enforced transitions with validation
- Clear phase boundaries

**3. Two-Stage AI Architecture**
- Separation of concerns: Text AI generates prompts, Image AI generates images
- Enables independent iteration on each stage
- Text AI is configurable/refinable without touching Image AI

**4. Full History Tracking**
- All prompt versions saved
- All generated images saved
- Complete iteration audit trail

**5. Narrative-First Approach**
- Prose narrative written before prompt generation
- Prompts are GENERATED from narrative, not manually written
- Text AI combines narrative + parametric codes

## Technology Choices

**Backend: NestJS**
- Modular architecture for workflow engine
- Strong TypeScript support
- Built-in dependency injection
- Easy to test

**Frontend: React**
- Component reusability for galleries/selection UI
- Rich ecosystem for image handling
- TanStack Query for data synchronization

**Database: PostgreSQL**
- Native full-text search (tsvector)
- JSONB support for flexible metadata
- Strong relationship handling
- Proven reliability

**ORM: TypeORM**
- TypeScript-native
- Migration support
- Clean entity definitions
- Query builder for complex searches

## Performance Considerations

**Search:** PostgreSQL GIN indexes on tsvector columns for fast full-text search

**Image Loading:** Lazy loading galleries, pagination for large result sets

**AI Integration:** Async job queue for batch operations (e.g., generating 20-40 sketches)

**State Management:** Optimistic UI updates with TanStack Query

## Security Considerations

**Authentication:** TBD based on deployment context (solo creator vs. potential sharing)

**API Validation:** Request validation on all endpoints

**SQL Injection:** Protected by TypeORM parameterized queries

**File Storage:** Validated file types, size limits for uploaded/generated images
