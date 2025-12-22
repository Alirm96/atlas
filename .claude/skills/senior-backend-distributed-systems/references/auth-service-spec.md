# Identity & Auth Service API Specification

## Service Overview

| Property | Value |
|----------|-------|
| Language | Go |
| Port | 8080 |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | JWT + JWK rotation |
| Password | Argon2id |

## Database Schema

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    onboarding_state VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User preferences
CREATE TABLE user_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    timezone VARCHAR(50) DEFAULT 'UTC',
    locale VARCHAR(10) DEFAULT 'en-US',
    eisenhower_importance_threshold DECIMAL(3,2) DEFAULT 0.5,
    eisenhower_urgency_window_days INT DEFAULT 30,
    daily_work_minutes INT DEFAULT 480,
    default_taxonomy_version_id UUID,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Refresh tokens
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    device_info JSONB,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    revoked_at TIMESTAMPTZ
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id) WHERE revoked_at IS NULL;

-- JWK keys (for rotation)
CREATE TABLE jwk_keys (
    kid VARCHAR(50) PRIMARY KEY,
    private_key BYTEA NOT NULL,
    public_key BYTEA NOT NULL,
    algorithm VARCHAR(10) DEFAULT 'RS256',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE
);
```

## API Endpoints

### POST /auth/signup

Create new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ssw0rd!"
}
```

**Response (201):**
```json
{
  "user_id": "uuid",
  "email": "user@example.com",
  "access_token": "eyJ...",
  "refresh_token": "uuid",
  "expires_in": 3600
}
```

**Errors:**
- `400` - Invalid email or weak password
- `409` - Email already exists

**Implementation notes:**
- Validate password strength (min 8 chars, mixed case, number, special)
- Hash with Argon2id
- Generate JWT + refresh token
- Send verification email (async)

---

### POST /auth/login

Authenticate user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ssw0rd!",
  "device_info": {
    "platform": "web",
    "user_agent": "..."
  }
}
```

**Response (200):**
```json
{
  "user_id": "uuid",
  "access_token": "eyJ...",
  "refresh_token": "uuid",
  "expires_in": 3600
}
```

**Errors:**
- `401` - Invalid credentials
- `403` - Account locked (too many attempts)

---

### POST /auth/refresh

Refresh access token.

**Request:**
```json
{
  "refresh_token": "uuid"
}
```

**Response (200):**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "new-uuid",
  "expires_in": 3600
}
```

**Notes:**
- Rotate refresh token on each use
- Revoke old refresh token

---

### POST /auth/logout

Revoke refresh token.

**Request:**
```json
{
  "refresh_token": "uuid"
}
```

**Response (204):** No content

---

### GET /me

Get current user profile.

**Headers:** `Authorization: Bearer {access_token}`

**Response (200):**
```json
{
  "user_id": "uuid",
  "email": "user@example.com",
  "email_verified": true,
  "onboarding_state": "completed",
  "preferences": {
    "timezone": "America/New_York",
    "locale": "en-US",
    "eisenhower_importance_threshold": 0.5,
    "eisenhower_urgency_window_days": 30,
    "daily_work_minutes": 480,
    "default_taxonomy_version_id": "uuid"
  },
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

### PATCH /me/preferences

Update user preferences.

**Headers:** `Authorization: Bearer {access_token}`

**Request:**
```json
{
  "timezone": "Europe/London",
  "eisenhower_urgency_window_days": 14
}
```

**Response (200):**
```json
{
  "preferences": {
    "timezone": "Europe/London",
    "locale": "en-US",
    "eisenhower_importance_threshold": 0.5,
    "eisenhower_urgency_window_days": 14,
    "daily_work_minutes": 480
  }
}
```

**Side effects:**
- Emits `user.updated.v1` event

---

### GET /.well-known/jwks.json

Public JWK set for token verification.

**Response (200):**
```json
{
  "keys": [
    {
      "kty": "RSA",
      "kid": "key-2024-01",
      "use": "sig",
      "alg": "RS256",
      "n": "...",
      "e": "AQAB"
    }
  ]
}
```

**Notes:**
- Cache with 1-hour TTL
- Include current + previous key during rotation

---

## JWT Structure

### Access Token Claims

```json
{
  "iss": "identity-service",
  "sub": "user-uuid",
  "aud": ["productivity-api"],
  "exp": 1704067200,
  "iat": 1704063600,
  "jti": "token-uuid",
  "email": "user@example.com",
  "email_verified": true
}
```

### Token Lifetimes

| Token Type | Lifetime |
|------------|----------|
| Access Token | 1 hour |
| Refresh Token | 30 days |
| JWK Key | 90 days (rotate every 30) |

---

## Events Emitted

### user.updated.v1

**Topic:** `user.updated.v1`
**Partition key:** `user_id`

```json
{
  "event_id": "uuid",
  "event_type": "user.updated",
  "event_version": "v1",
  "origin_service": "identity-service",
  "origin_timestamp": "ISO8601",
  "payload": {
    "user_id": "uuid",
    "changed_fields": ["timezone", "eisenhower_urgency_window_days"],
    "preferences": {
      "timezone": "Europe/London",
      "eisenhower_urgency_window_days": 14
    }
  }
}
```

**Consumers:**
- Dashboard Aggregator (recalculate urgency buckets)
- Notification Service (update timezone for scheduling)

---

## Go Implementation Patterns

### Password Hashing

```go
import "golang.org/x/crypto/argon2"

type PasswordHasher struct {
    time    uint32
    memory  uint32
    threads uint8
    keyLen  uint32
}

func NewPasswordHasher() *PasswordHasher {
    return &PasswordHasher{
        time:    1,
        memory:  64 * 1024,
        threads: 4,
        keyLen:  32,
    }
}

func (h *PasswordHasher) Hash(password string) (string, error) {
    salt := make([]byte, 16)
    rand.Read(salt)
    
    hash := argon2.IDKey([]byte(password), salt, h.time, h.memory, h.threads, h.keyLen)
    
    // Encode as: $argon2id$v=19$m=65536,t=1,p=4$salt$hash
    return h.encode(salt, hash), nil
}

func (h *PasswordHasher) Verify(password, encoded string) bool {
    salt, hash, err := h.decode(encoded)
    if err != nil {
        return false
    }
    
    computed := argon2.IDKey([]byte(password), salt, h.time, h.memory, h.threads, h.keyLen)
    return subtle.ConstantTimeCompare(hash, computed) == 1
}
```

### JWT with JWK Rotation

```go
type JWTService struct {
    keyStore   KeyStore
    issuer     string
    audience   []string
    accessTTL  time.Duration
}

func (s *JWTService) Generate(user User) (string, error) {
    key, kid, err := s.keyStore.GetActiveKey()
    if err != nil {
        return "", err
    }

    claims := jwt.MapClaims{
        "iss":            s.issuer,
        "sub":            user.ID,
        "aud":            s.audience,
        "exp":            time.Now().Add(s.accessTTL).Unix(),
        "iat":            time.Now().Unix(),
        "jti":            uuid.New().String(),
        "email":          user.Email,
        "email_verified": user.EmailVerified,
    }

    token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
    token.Header["kid"] = kid

    return token.SignedString(key)
}

func (s *JWTService) Validate(tokenString string) (*Claims, error) {
    token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
        kid, ok := token.Header["kid"].(string)
        if !ok {
            return nil, ErrMissingKID
        }
        return s.keyStore.GetPublicKey(kid)
    })

    if err != nil {
        return nil, err
    }

    claims, ok := token.Claims.(jwt.MapClaims)
    if !ok || !token.Valid {
        return nil, ErrInvalidToken
    }

    return parseClaims(claims)
}
```

---

## Health & Metrics

### GET /health

```json
{
  "status": "healthy",
  "checks": {
    "database": "ok",
    "redis": "ok"
  }
}
```

### Prometheus Metrics

```
# Authentication
auth_login_total{status="success|failure"}
auth_signup_total{status="success|failure"}
auth_token_refresh_total

# Latency
auth_request_duration_seconds{endpoint="/auth/login"}

# Active sessions
auth_active_refresh_tokens{user_id}
```
