# actual-interface

[![PR Checks](https://github.com/roshanrane24/actual-interface/actions/workflows/pr-checks.yml/badge.svg)](https://github.com/roshanrane24/actual-interface/actions/workflows/pr-checks.yml)
[![Release on Merge](https://github.com/roshanrane24/actual-interface/actions/workflows/on-merge-release.yml/badge.svg)](https://github.com/roshanrane24/actual-interface/actions/workflows/on-merge-release.yml)
[![Docker Image](https://img.shields.io/badge/docker-roshanrane24%2Factual--interface-blue?logo=docker)](https://hub.docker.com/r/roshanrane24/actual-interface)
[![Actual Budget](https://img.shields.io/badge/Actual%20Budget-v26.8.1%2B-blueviolet.svg)](https://actualbudget.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org)

**actual-interface** is a high-performance Express REST API gateway and TypeScript client library for interacting with [Actual Budget](https://actualbudget.org/docs/api/reference/).

---

## 🏷️ Supported Actual Budget Version

| Dependency / Component | Supported Version |
| :--- | :--- |
| **Actual Budget API (`@actual-app/api`)** | `^26.8.1` |
| **Actual Server / Desktop Compatibility** | `v26.8.1` and higher |

---

## ✨ Features

- 🏛️ **Complete API Coverage**: Supports all Actual Budget API entities: Accounts, Transactions, Categories, Category Groups, Budgets, Payees, Tags, Rules, Schedules, Notes, Bank Sync, and AQL Queries.
- 🔒 **Singleton Architecture**: Thread-safe singleton client managing session lifecycle, auto-initialization, and safe shutdown handlers.
- 📐 **Strict TypeScript Types**: Fully typed request/response models mapping directly to `@actual-app/api` and `@actual-app/core`.
- 🐳 **Multi-Arch Docker Support**: Production-ready, non-root multi-arch container (`linux/amd64`, `linux/arm64`).
- 🔄 **Automated CI/CD**: Automated PR validation, secret scanning, semantic release tagging, and Docker Hub image publishing.

---

## 🚀 Quick Start

### 1. Installation

```bash
git clone https://github.com/roshanrane24/actual-interface.git
cd actual-interface
npm ci
```

### 2. Configuration

Create a `.env` file in the root directory:

```ini
PORT=3000
ACTUAL_DATA_DIR=./data
ACTUAL_SERVER_URL=http://localhost:11006
ACTUAL_SERVER_PASS=your-server-password
ACTUAL_SYNC_ID=your-sync-id
ACTUAL_VERBOSE=false
```

### 3. Build & Run

```bash
# Build TypeScript
npm run build

# Start server
npm start
```

---

## 🐳 Docker Deployment

### Run with Docker CLI

```bash
docker run -d \
  --name actual-interface \
  -p 3000:3000 \
  -e ACTUAL_SERVER_URL=http://your-actual-server:5006 \
  -e ACTUAL_SERVER_PASS=your-password \
  -e ACTUAL_SYNC_ID=your-budget-sync-id \
  -v actual_data:/app/data \
  roshanrane24/actual-interface:latest
```

### Run with Docker Compose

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
    volumes:
      - actual_data:/app/data

volumes:
  actual_data:
```

---

## 📡 API Overview

All routes are mounted under `/api/v1/*`:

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
| `/api/v1/budget/download` | `POST` | Download remote budget |
| `/api/v1/budget/sync` | `POST` | Sync local changes with server |
| `/api/v1/budget/export` | `GET` | Export budget as zip |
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

## 🛠️ Programmatic TypeScript Usage

You can also import and use the singleton client directly in TypeScript:

```typescript
import actualAPI from './actual/index.js';

// Query accounts
const accounts = await actualAPI.accounts.getAccounts();

// Add transactions
await actualAPI.transactions.addTransactions(accountId, [
  {
    date: '2026-08-22',
    amount: -1500, // in integer cents (-$15.00)
    payee_name: 'Grocery Store',
  },
]);
```

---

## 📚 Development & CI/CD Guide

For detailed documentation on the development lifecycle, code styling, PR validation, release process, and CI/CD pipelines, see [DEVELOPMENT.md](DEVELOPMENT.md).

---

## 🙏 Credits & Acknowledgements

This project is built upon and interfaces with **[Actual Budget](https://actualbudget.org/)**, a super fast and privacy-focused open-source personal finance system.

- **Website**: [actualbudget.org](https://actualbudget.org/)
- **Repository**: [github.com/actualbudget/actual](https://github.com/actualbudget/actual)
- **API Reference**: [actualbudget.org/docs/api/reference/](https://actualbudget.org/docs/api/reference/)
- **NPM Package**: [`@actual-app/api`](https://www.npmjs.com/package/@actual-app/api)

Special thanks to the Actual Budget community and open-source contributors for creating and maintaining such an amazing budgeting platform.

> *Disclaimer: `actual-interface` is an independent open-source project and is not officially affiliated with or endorsed by Actual Budget.*

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
