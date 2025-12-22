# API Design

**Status:** active
**Last Updated:** 2025-12-22
**Related:** @system-architecture.md, @database-schema.md, @state-machine.md

## Overview

REST API design for AI Artistic Atlas backend. All endpoints return JSON. Authentication TBD based on deployment context.

## Base URL

```
http://localhost:3000/api
```

---

## Regions

### GET /regions

List all regions.

**Response:**
```json
{
  "regions": [
    {
      "id": "uuid",
      "name": "Northern Highlands",
      "description": "Mountain fortresses and highland settlements",
      "anchor_count": 15,
      "created_at": "2025-01-15T10:00:00Z"
    }
  ]
}
```

### POST /regions

Create new region.

**Request:**
```json
{
  "name": "Northern Highlands",
  "description": "Mountain fortresses and highland settlements"
}
```

**Response:** (201 Created)
```json
{
  "id": "uuid",
  "name": "Northern Highlands",
  "description": "Mountain fortresses and highland settlements",
  "created_at": "2025-01-15T10:00:00Z"
}
```

### GET /regions/:id

Get region with all anchors.

**Response:**
```json
{
  "id": "uuid",
  "name": "Northern Highlands",
  "description": "...",
  "anchors": [
    {
      "id": "uuid",
      "code": "A001",
      "name": "Ironpeak Citadel",
      "status": "variant_generation"
    }
  ]
}
```

### PATCH /regions/:id

Update region details.

### DELETE /regions/:id

Delete region (cascades to all anchors).

---

## Anchors

### GET /anchors

List anchors with filtering.

**Query Parameters:**
- `region_id` - Filter by region
- `status` - Filter by status (draft, rough_sketches, etc.)
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 20)

**Response:**
```json
{
  "anchors": [
    {
      "id": "uuid",
      "code": "A001",
      "name": "Ironpeak Citadel",
      "region": {
        "id": "uuid",
        "name": "Northern Highlands"
      },
      "status": "variant_generation",
      "updated_at": "2025-01-20T14:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45
  }
}
```

### POST /anchors

Create new anchor.

**Request:**
```json
{
  "region_id": "uuid",
  "code": "A042",
  "name": "Ironpeak Citadel",
  "base_narrative": "A fortress carved into living stone...",
  "lore_constants": {
    "canon_mentions": ["The siege of 1247", "Last stand of House Iron"],
    "cultural_ownership": "Northern clans"
  },
  "geography_constants": {
    "terrain": "Mountain peak",
    "elevation": "3200m",
    "orientation": "South-facing"
  },
  "material_constants": {
    "primary": "Stone (granite)",
    "secondary": "Iron reinforcement"
  }
}
```

**Response:** (201 Created)
```json
{
  "id": "uuid",
  "code": "A042",
  "name": "Ironpeak Citadel",
  "status": "draft",
  "created_at": "2025-01-15T10:00:00Z"
}
```

### GET /anchors/:id

Get anchor with full details.

**Response:**
```json
{
  "id": "uuid",
  "code": "A042",
  "name": "Ironpeak Citadel",
  "region": { "id": "uuid", "name": "Northern Highlands" },
  "base_narrative": "A fortress carved into living stone...",
  "lore_constants": { ... },
  "geography_constants": { ... },
  "material_constants": { ... },
  "mood_atmosphere": { ... },
  "status": "variant_generation",
  "sketch_count": 65,
  "variant_count": 6,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-20T14:30:00Z"
}
```

### PATCH /anchors/:id

Update anchor details.

### POST /anchors/:id/advance-state

Advance anchor to next state.

**Request:**
```json
{
  "to_state": "rough_sketches"
}
```

**Response:**
```json
{
  "id": "uuid",
  "status": "rough_sketches",
  "previous_status": "draft",
  "updated_at": "2025-01-15T11:00:00Z"
}
```

**Error Response:** (400 Bad Request)
```json
{
  "error": "Invalid state transition",
  "message": "Cannot transition from 'draft' to 'funnel_round_1'"
}
```

### DELETE /anchors/:id

Delete anchor (cascades to sketches/variants).

---

## Sketches

### GET /anchors/:anchor_id/sketches

Get all sketches for anchor.

**Query Parameters:**
- `phase` - Filter by phase (rough, funnel_round_1, etc.)
- `selected` - Filter by selection (true/false)

**Response:**
```json
{
  "sketches": [
    {
      "id": "uuid",
      "phase": "funnel_round_1",
      "composition_code": "C3",
      "light_code": "L5",
      "palette_code": null,
      "style_code": null,
      "prompt_text": "A fortress carved into living stone, composition: three-quarter view...",
      "image_url": "/images/sketches/uuid.png",
      "selected": true,
      "created_at": "2025-01-16T09:00:00Z"
    }
  ]
}
```

### POST /anchors/:anchor_id/sketches/generate

Generate batch of sketches.

**Request:**
```json
{
  "phase": "rough",
  "count": 30,
  "parameters": {
    "style_constraint": "black_white_only"
  }
}
```

**Response:** (202 Accepted - async job)
```json
{
  "job_id": "uuid",
  "status": "processing",
  "estimated_completion": "2025-01-16T09:15:00Z"
}
```

### PATCH /sketches/:id

Update sketch (selection, notes).

**Request:**
```json
{
  "selected": true,
  "notes": "Strong silhouette, good scale relationship"
}
```

### DELETE /sketches/:id

Delete sketch.

---

## Variants

### GET /anchors/:anchor_id/variants

Get all variants for anchor.

**Response:**
```json
{
  "variants": [
    {
      "id": "uuid",
      "variant_number": 1,
      "composition_code": "C3",
      "light_code": "L5",
      "palette_code": "P2",
      "style_code": "S7",
      "status": "iterating",
      "prompt_version_count": 4,
      "final_image_url": null,
      "in_portfolio": false
    }
  ]
}
```

### POST /anchors/:anchor_id/variants

Create new variant.

**Request:**
```json
{
  "variant_number": 1,
  "composition_code": "C3",
  "light_code": "L5",
  "palette_code": "P2",
  "style_code": "S7"
}
```

**Response:** (201 Created)
```json
{
  "id": "uuid",
  "variant_number": 1,
  "status": "planned",
  "created_at": "2025-01-18T10:00:00Z"
}
```

### GET /variants/:id/prompt-versions

Get all prompt iterations for variant.

**Response:**
```json
{
  "variant": {
    "id": "uuid",
    "variant_number": 1,
    "codes": "C3/L5/P2/S7"
  },
  "prompt_versions": [
    {
      "id": "uuid",
      "version_number": 1,
      "prompt_text": "A fortress carved into living stone...",
      "text_ai_instruction": "Emphasize weathered texture",
      "image_url": "/images/variants/uuid-v1.png",
      "is_keeper": false,
      "notes": "Too clean, needs more weathering",
      "created_at": "2025-01-18T11:00:00Z"
    },
    {
      "id": "uuid",
      "version_number": 2,
      "prompt_text": "A weathered fortress carved into ancient stone...",
      "text_ai_instruction": "Emphasize age and erosion",
      "image_url": "/images/variants/uuid-v2.png",
      "is_keeper": true,
      "notes": "Perfect balance of age and structure",
      "created_at": "2025-01-18T11:30:00Z"
    }
  ]
}
```

### POST /variants/:id/prompt-versions

Generate new prompt version (iteration).

**Request:**
```json
{
  "text_ai_instruction": "Emphasize age and erosion",
  "notes": "Trying to add more weathering"
}
```

**Response:** (201 Created)
```json
{
  "id": "uuid",
  "version_number": 3,
  "prompt_text": "Generated prompt...",
  "image_url": "/images/variants/uuid-v3.png",
  "created_at": "2025-01-18T12:00:00Z"
}
```

### PATCH /variants/:id

Update variant (status, portfolio selection, final image).

**Request:**
```json
{
  "status": "complete",
  "final_image_url": "/images/variants/uuid-v2.png",
  "in_portfolio": true
}
```

---

## Search

### GET /search

Full-text search across prompts.

**Query Parameters:**
- `q` - Search query (required)
- `entity` - Filter by entity type (sketches, variants, or both)
- `anchor_id` - Limit to specific anchor
- `page` - Page number
- `limit` - Results per page

**Response:**
```json
{
  "results": [
    {
      "type": "sketch",
      "id": "uuid",
      "anchor": {
        "code": "A042",
        "name": "Ironpeak Citadel"
      },
      "prompt_text": "A fortress carved into living stone...",
      "image_url": "/images/sketches/uuid.png",
      "match_score": 0.85
    },
    {
      "type": "prompt_version",
      "id": "uuid",
      "variant": {
        "anchor_code": "A015",
        "variant_number": 3
      },
      "prompt_text": "Ancient stone walls weathered by time...",
      "image_url": "/images/variants/uuid-v4.png",
      "match_score": 0.72
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error type",
  "message": "Human-readable error message",
  "details": { /* optional additional context */ }
}
```

**Common HTTP Status Codes:**
- `200 OK` - Successful GET/PATCH
- `201 Created` - Successful POST
- `202 Accepted` - Async job queued
- `400 Bad Request` - Validation error
- `404 Not Found` - Resource not found
- `409 Conflict` - State conflict (e.g., invalid transition)
- `500 Internal Server Error` - Server error

---

## Pagination

Standard pagination for list endpoints:

**Query Parameters:**
- `page` - Page number (1-indexed, default: 1)
- `limit` - Results per page (default: 20, max: 100)

**Response:**
```json
{
  "data": [ /* results */ ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 145,
    "total_pages": 8
  }
}
```

---

## Batch Operations

### POST /anchors/:anchor_id/funnel/generate-round

Generate sketches for specific funnel round.

**Request:**
```json
{
  "round": 1,
  "fixed_parameters": {
    "light_code": "L1",
    "palette_code": "P1",
    "style_code": "S1"
  },
  "vary_parameter": "composition",
  "options": ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"]
}
```

**Response:** (202 Accepted)
```json
{
  "job_id": "uuid",
  "status": "processing",
  "expected_sketch_count": 8
}
```

---

## Authentication

**TBD** - Authentication strategy depends on deployment:
- Solo creator: May skip auth entirely
- Shared deployment: JWT or session-based auth

Placeholder for future:
```
Authorization: Bearer <token>
```
