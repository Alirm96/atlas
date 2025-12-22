# Database Setup Guide

## Recommended: Docker Setup (Easy)

The project includes Docker configuration for PostgreSQL. This is the easiest way to get started.

### Prerequisites

```bash
# Install Docker and Docker Compose
sudo apt update
sudo apt install docker.io docker-compose
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to docker group (logout/login required)
sudo usermod -aG docker $USER
```

### Start Database with Docker

```bash
# Start all services (PostgreSQL + Backend + Frontend)
make dev

# Or manually:
docker-compose up -d postgres

# Verify database is running
docker-compose ps
docker-compose logs postgres

# Connect to database
make shell-db
# Or: docker-compose exec postgres psql -U atlas -d atlas_dev
```

Database is now ready! Skip to "Next Steps" section.

---

## Alternative: Manual PostgreSQL Installation

If you prefer to install PostgreSQL manually instead of using Docker:

### Ubuntu/Debian

```bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify installation
psql --version
```

### Check Service Status

```bash
sudo systemctl status postgresql
```

## Create Development Database

### Option 1: Using PostgreSQL User

```bash
# Switch to postgres user
sudo -u postgres psql

# In psql prompt:
CREATE DATABASE atlas_dev;
CREATE USER atlas WITH PASSWORD 'atlas_dev_password';
GRANT ALL PRIVILEGES ON DATABASE atlas_dev TO atlas;

# Enable UUID extension
\c atlas_dev
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

# Exit
\q
```

### Option 2: Using Your User

```bash
# Create your PostgreSQL user (replace 'youruser' with your username)
sudo -u postgres createuser --interactive --pwprompt youruser

# Create database
createdb atlas_dev

# Connect and enable extensions
psql atlas_dev
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\q
```

## Configuration

### Environment Variables

Create `.env` file in `backend/` directory:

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

# Storage
IMAGE_STORAGE_PATH=/home/ali/Desktop/AI-Artistic-Atlas/images
IMAGE_BASE_URL=http://localhost:3000/images
```

### Test Connection

```bash
# Test connection with psql
psql -h localhost -U atlas -d atlas_dev

# Or using connection string
psql postgresql://atlas:atlas_dev_password@localhost:5432/atlas_dev
```

## Create Test Database

```bash
# As postgres user or your user
createdb atlas_test

# Connect and enable extensions
psql atlas_test
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\q
```

## Verify Setup

Run this to verify everything is working:

```bash
# List databases
psql -U atlas -l

# Connect to atlas_dev
psql -U atlas -d atlas_dev

# Check extensions
\dx

# Should see uuid-ossp listed
```

## Troubleshooting

### Permission Denied

If you get permission denied:

```bash
# Grant your user superuser (development only)
sudo -u postgres psql
ALTER USER atlas WITH SUPERUSER;
\q
```

### Connection Refused

Check PostgreSQL is running:

```bash
sudo systemctl status postgresql
sudo systemctl start postgresql
```

### Password Authentication Failed

Reset password:

```bash
sudo -u postgres psql
ALTER USER atlas WITH PASSWORD 'new_password';
\q
```

Update your `.env` file with new password.

## Next Steps

After PostgreSQL is set up:
1. Install backend dependencies: `cd backend && npm install`
2. Run migrations: `npm run migration:run`
3. Seed data (optional): `npm run seed`
4. Start backend: `npm run dev`
