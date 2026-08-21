# Development Flow & CI/CD Documentation

This document outlines the development lifecycle, architecture principles, code quality standards, and CI/CD automation pipelines for the **actual-interface** project.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Local Development Setup](#local-development-setup)
   - [Prerequisites](#prerequisites)
   - [Environment Variables](#environment-variables)
   - [Installation & Build](#installation--build)
   - [Formatting & Code Quality](#formatting--code-quality)
3. [Actual API Interface Design](#actual-api-interface-design)
   - [Singleton Pattern & Lifecycle](#singleton-pattern--lifecycle)
   - [Domain Interfaces](#domain-interfaces)
   - [Route Mapping](#route-mapping)
4. [CI/CD Pipelines & Automation](#cicd-pipelines--automation)
   - [Configuring Required GitHub Secrets](#configuring-required-github-secrets)
   - [1. PR Validation Checks (`pr-checks.yml`)](#1-pr-validation-checks-pr-checksyml)
   - [2. Release Workflow (`on-merge-release.yml`)](#2-release-workflow-on-merge-releaseyml)
   - [3. Manual Snapshot Deployment (`deploy-image.yml`)](#3-manual-snapshot-deployment-deploy-imageyml)
   - [4. Composite Actions](#4-composite-actions)
   - [5. Dependabot (`dependabot.yml`)](#5-dependabot-dependabotyml)
5. [Docker & Containerization](#docker--containerization)
   - [Multi-stage Build Structure](#multi-stage-build-structure)
   - [Running with Docker Compose](#running-with-docker-compose)
6. [Credits & Acknowledgements](#credits--acknowledgements)

---

## Architecture Overview

**actual-interface** is a Node.js / TypeScript RESTful gateway for [Actual Budget](https://actualbudget.org/docs/api/reference/). It connects to an Actual Server instance, maintains an authenticated session with local or remote budget files, and provides strongly-typed HTTP endpoints.

```
┌──────────────────────────────────────────────────────────┐
│                      Client / HTTP                       │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│              Express.js Router (/api/v1/*)               │
│  (/account, /transaction, /category, /budget, etc.)      │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│                Actual Singleton Client                   │
│          implements IActualAPI (sub-interfaces)          │
│    (Auto-init, Session Management, Shutdown hooks)       │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│             @actual-app/api / Actual Server              │
└──────────────────────────────────────────────────────────┘
```

- **Module System**: ECMAScript Modules (`NodeNext` resolution).
- **Type Safety**: Strictly typed models and DTO interfaces mapping directly to `@actual-app/api` and `@actual-app/core`.
- **Resilience**: Lazy / on-demand initialization with process termination signals (`SIGINT`, `SIGTERM`, `beforeExit`) cleanly closing budget sync locks.

---

## Local Development Setup

### Prerequisites

- **Node.js**: `v24.x` (or `v22.x` / `v20.x`)
- **npm**: `v10.x` or higher
- **Git**

### Environment Variables

Create a `.env` file in the project root:

```ini
PORT=3000
ACTUAL_DATA_DIR=./data
ACTUAL_SERVER_URL=http://localhost:11006
ACTUAL_SERVER_PASS=your-actual-password
ACTUAL_SYNC_ID=your-budget-sync-id
ACTUAL_VERBOSE=false
CACHE_TYPE=in-memory
```

### Installation & Build

```bash
# 1. Install dependencies
npm ci

# 2. Build TypeScript files
npm run build

# 3. Start the application
npm start
```

### Formatting & Code Quality

The repository uses [Prettier](https://prettier.io/) for unified code styling:

```bash
# Check code formatting
npm run format:check

# Automatically fix formatting issues
npm run format
```

---

## Actual API Interface Design

### Singleton Pattern & Lifecycle

The connection to Actual Budget is managed by the `Actual` class exported from [`src/actual/index.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/index.ts).

- Implements the aggregated [`IActualAPI`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/index.ts) contract.
- Guarantees a single global instance via `Actual.getInstance()` / `actualAPI`.
- Automatic initialization guards ensure `init()` is completed prior to executing any API call.

```typescript
import actualAPI from './actual/index.js';

// Access via top-level or namespaced domain modules:
const accounts = await actualAPI.accounts.getAccounts();
const transactions = await actualAPI.transactions.getTransactions(accountId, '2026-01-01', '2026-01-31');
```

### Domain Interfaces

All API contracts reside in [`src/actual/interfaces/`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/):

| Interface | File | Description |
| :--- | :--- | :--- |
| `IAccountAPI` | [`account.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/account.interface.ts) | Accounts CRUD, balances, close/reopen |
| `ITransactionAPI` | [`transaction.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/transaction.interface.ts) | Transactions fetch, add, reconcile/import, update, delete |
| `ICategoryAPI` | [`category.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/category.interface.ts) | Categories and category groups management |
| `IBudgetAPI` | [`budget.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/budget.interface.ts) | Budget loading, sync, export, month holds, carryover |
| `IPayeeAPI` | [`payee.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/payee.interface.ts) | Payee CRUD, common payees, payee merging |
| `ITagAPI` | [`tag.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/tag.interface.ts) | Tags CRUD |
| `IRuleAPI` | [`rule.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/rule.interface.ts) | Rules CRUD and payee-specific rules |
| `IScheduleAPI` | [`schedule.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/schedule.interface.ts) | Schedules CRUD |
| `INoteAPI` | [`note.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/note.interface.ts) | Entity notes lookup & update |
| `IBankSyncAPI` | [`bank-sync.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/bank-sync.interface.ts) | Bank account synchronization trigger |
| `IQueryAPI` | [`query.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/query.interface.ts) | AQL queries and name-to-ID resolution |
| `IUtilsAPI` | [`query.interface.ts`](file:///home/greenalien/Dev/actual-interface/src/actual/interfaces/query.interface.ts) | Amount to integer cent conversions |

### Route Mapping

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v1/account` | `GET`, `POST` | List and create accounts |
| `/api/v1/account/:id/balance` | `GET` | Get account balance |
| `/api/v1/account/:id` | `PATCH`, `DELETE` | Update or delete account |
| `/api/v1/account/:id/close` | `POST` | Close account with transfer |
| `/api/v1/account/:id/reopen` | `POST` | Reopen closed account |
| `/api/v1/transaction` | `GET` | Get transactions for date range |
| `/api/v1/transaction/add` | `POST` | Add transactions |
| `/api/v1/transaction/import` | `POST` | Import & reconcile transactions |
| `/api/v1/transaction/:id` | `PATCH`, `DELETE` | Update or delete transaction |
| `/api/v1/category` | `GET`, `POST` | List and create categories |
| `/api/v1/category/:id` | `PATCH`, `DELETE` | Update or delete category |
| `/api/v1/category/groups` | `GET`, `POST` | List and create category groups |
| `/api/v1/category/groups/:id`| `PATCH`, `DELETE` | Update or delete category group |
| `/api/v1/budget` | `GET` | List available budgets |
| `/api/v1/budget/load` | `POST` | Load local budget file |
| `/api/v1/budget/download` | `POST` | Download remote budget by sync ID |
| `/api/v1/budget/sync` | `POST` | Sync local changes with server |
| `/api/v1/budget/export` | `GET` | Export budget as zip file |
| `/api/v1/budget/months` | `GET` | List budget months |
| `/api/v1/budget/months/:month`| `GET` | Get budget data for specific month |
| `/api/v1/payee` | `GET`, `POST` | List and create payees |
| `/api/v1/payee/merge` | `POST` | Merge payees |
| `/api/v1/tag` | `GET`, `POST` | List and create tags |
| `/api/v1/schedule` | `GET`, `POST` | List and create schedules |
| `/api/v1/rule` | `GET`, `POST` | List and create rules |
| `/api/v1/note/:id` | `GET`, `PUT` | Read and update entity note |
| `/api/v1/bank-sync/run` | `POST` | Run bank synchronization |
| `/api/v1/query/aql` | `POST` | Execute raw AQL query |
| `/api/v1/query/id-by-name` | `GET` | Lookup ID by name & type |

---

## CI/CD Pipelines & Automation

### Configuring Required GitHub Secrets

The release and deployment workflows push container images to Docker Hub and publish GitHub releases.

> [!IMPORTANT]
> Ensure the following secrets are added as **Repository Secrets** under:
> **GitHub Repository** -> **Settings** -> **Secrets and variables** -> **Actions** -> **Repository secrets** (Click **New repository secret**).
>
> *(Note: If you add them under an "Environment" instead of "Repository secrets", jobs cannot access them unless `environment: <name>` is explicitly specified).*

| Secret Name | Description |
| :--- | :--- |
| `DOCKERHUB_USERNAME` | Your Docker Hub account username (e.g., `roshanrane24`) |
| `DOCKERHUB_TOKEN` | Your Docker Hub Personal Access Token (PAT) with read/write permissions |
| `GITHUB_TOKEN` | Automatically provided by GitHub Actions (ensure **Read and write permissions** under **Settings -> Actions -> General -> Workflow permissions**) |

---

### 1. PR Validation Checks (`pr-checks.yml`)

Runs on every Pull Request targeting the `main` branch.

- 🧪 **Build & Typecheck**: Executes `npm run build` (`tsc`) with strict NodeNext checks.
- 🎨 **Prettier Formatting Check**: Validates formatting using `npm run format:check`.
- 🛡️ **Secret Scanning**: Runs [Gitleaks](https://github.com/gitleaks/gitleaks-action) across full git history to catch accidental secret commits.
- 🤖 **Dependabot Metadata**: Extracts metadata for automated Dependabot PRs.

---

### 2. Release Workflow (`on-merge-release.yml`)

Runs automatically on push to `main`, or **manually on-demand** via GitHub Actions UI (`workflow_dispatch`). Includes loop-prevention guards (`[skip ci]` and message filters) to prevent release commits from triggering recursive builds.

- **Triggers**:
  - `push` to `main` branch (filtered to ignore release/skip commits).
  - `workflow_dispatch` manual trigger (with optional input `release_version` to explicitly set release version).
- **Execution Flow**:
  1. **Version Calculation**: Reads current version from `package.json` (or uses manual input), computes release tag (`vX.Y.Z`), and calculates next iteration (`X.Y.(Z+1)-SNAPSHOT`).
  2. **Version Update**: Sets `package.json` to absolute release version.
  3. **Build**: Compiles production assets.
  4. **Git Tagging & Commit**: Commits release version with `[skip ci]`, tags `vX.Y.Z`, and pushes tag to remote.
  5. **GitHub Release**: Publishes a GitHub Release with changelog via `softprops/action-gh-release@v3`.
  6. **Docker Multi-Arch Build & Push**: Builds and pushes Docker images to Docker Hub (`roshanrane24/actual-interface`):
     - `roshanrane24/actual-interface:latest`
     - `roshanrane24/actual-interface:X.Y.Z`
     - `roshanrane24/actual-interface:vX.Y.Z`
     - `roshanrane24/actual-interface:<commit-sha>`
  7. **Snapshot Increment**: Bumps `package.json` to next iteration (`X.Y.(Z+1)-SNAPSHOT`) and commits back to `main` with `[skip ci]` to prevent recursive workflow triggers.

---

### 3. Manual Snapshot Deployment (`deploy-image.yml`)

Provides a `workflow_dispatch` trigger to build and push an on-demand Docker snapshot image without cutting a formal GitHub release.

- **Input**: Optional custom image tag (defaults to current version in `package.json`).
- **Tags Pushed**:
  - `roshanrane24/actual-interface:snapshot`
  - `roshanrane24/actual-interface:<tag>`
  - `roshanrane24/actual-interface:latest`
  - `roshanrane24/actual-interface:<commit-sha>`

---

### 4. Composite Actions

- **`setup-project`**: Encapsulates `actions/setup-node@v4` with dependency caching on `package-lock.json` and runs `npm ci`.
- **`build-push-docker`**: Validates credentials, configures QEMU, Docker Buildx, authenticates with Docker Hub (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`), and builds multi-arch images (`linux/amd64`, `linux/arm64`).

---

### 5. Dependabot (`dependabot.yml`)

Configured for weekly automated dependency checks across:
- `npm` dependencies in root directory.
- `github-actions` workflow versions.

---

## Docker & Containerization

### Multi-stage Build Structure

[`Dockerfile`](file:///home/greenalien/Dev/actual-interface/Dockerfile) uses a two-stage approach for minimal runtime image size and security:

1. **Stage 1 (Builder)**: `node:24-alpine` installs all dependencies and compiles TypeScript into `dist/`.
2. **Stage 2 (Runtime)**: `node:24-alpine` installs only production dependencies (`npm ci --omit=dev`), runs as non-root user `appuser`, and exposes port `3000`.

### Running with Docker Compose

```yaml
version: '3.8'

services:
  actual-interface:
    image: roshanrane24/actual-interface:latest
    container_name: actual-interface
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - ACTUAL_SERVER_URL=http://actual-server:5006
      - ACTUAL_SERVER_PASS=secret-password
      - ACTUAL_SYNC_ID=your-sync-id
      - ACTUAL_DATA_DIR=/app/data
      - ACTUAL_VERBOSE=false
    volumes:
      - actual_data:/app/data

volumes:
  actual_data:
```

---

## Credits & Acknowledgements

This project is built upon and interfaces with **[Actual Budget](https://actualbudget.org/)**, a fast and privacy-focused open-source personal finance system.

- **Website**: [actualbudget.org](https://actualbudget.org/)
- **Repository**: [github.com/actualbudget/actual](https://github.com/actualbudget/actual)
- **API Reference**: [actualbudget.org/docs/api/reference/](https://actualbudget.org/docs/api/reference/)
- **NPM Package**: [`@actual-app/api`](https://www.npmjs.com/package/@actual-app/api)
