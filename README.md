# Cartify

[![CI](https://github.com/TsimpoKon/cartify/actions/workflows/ci.yml/badge.svg)](https://github.com/TsimpoKon/cartify/actions/workflows/ci.yml)

A full-stack e-commerce portfolio application built with React, TypeScript, Express and PostgreSQL.

## Application preview

### Storefront

![Cartify storefront](storefront.png)

### Administrator dashboard

![Cartify administrator dashboard](admin.png)

Both screenshots were captured during the successful CI #13 Playwright browser tests.

## Features
- Searchable product catalog and category filters
- Shopping cart with quantity controls
- Customer registration, JWT authentication and order history
- Demo checkout with server-side prices, transactional inventory updates and row locking
- Administrator product creation, editing, deactivation and order overview

## Architecture
React/Vite frontend → Nginx same-origin API proxy → Express REST API → PostgreSQL.
Passwords use salted scrypt hashes. Authentication uses expiring JWTs and role checks. Monetary values are stored as integer cents (USD).

## Local setup
Install Docker Desktop, clone the repository and copy .env.example to .env. Replace the database password with a random alphanumeric value and JWT_SECRET with a random secret of at least 32 characters. Optionally set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before first startup.

Run:

```sh
docker compose up --build
```

Open http://localhost:8080. Register a customer or sign in with the configured admin account. Admin initialization never promotes an existing customer.

## Tests
Run npm install and npm test in backend and frontend separately. Run npm run build in frontend. GitHub Actions runs these checks on Ubuntu 24.04, starts Docker Compose, verifies checkout against PostgreSQL, runs Playwright customer and administrator journeys, and uploads storefront and admin screenshots. Integration and browser tests require a disposable database.

## Limitations
This is a demo store: checkout does not collect money or use Stripe. Product graphics are original inline SVG illustrations. Schema initialization is intended for a fresh database; versioned migrations, payment integration, production rate limiting, order fulfillment and HTTPS deployment remain future work. CI #13 (commit fcff2d3) passed all configured checks, including database integration and browser tests.
