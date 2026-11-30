# barberplug-v2

Website for the BarberPlug barbershop: public site in Bulgarian and English, plus an admin area where the Owner manages the Gallery and page texts.

## Stack

- **backend/**: Java 21, Spring Boot 3, Maven, Flyway, PostgreSQL
- **frontend/**: React, TypeScript, Vite, Tailwind
- **infra/**: Terraform for AWS (S3, CloudFront, ECS Fargate, RDS, SES, Route 53)
- **Local dev**: Docker Compose (Postgres + LocalStack for S3/SES)

## Local development

Needs Java 21, Node 26 and Docker.

```sh
docker compose up -d            # Postgres + LocalStack
cp backend/.env.example backend/.env   # Owner account created on first start

cd backend && ./mvnw spring-boot:run   # API on http://localhost:8080
cd frontend && npm install && npm run dev   # site on http://localhost:5173/bg
```

Admin area: `http://localhost:5173/admin`, sign in with the values from `backend/.env`. The dev server proxies `/api` to the backend.

Contact Messages are "emailed" through LocalStack locally; read them at `http://localhost:4566/_aws/ses`.

To run the backend from its container image instead (the same image that runs on AWS): stop `spring-boot:run`, then `docker compose --profile app up -d --build`.

Tests: `./mvnw verify` in `backend/`, `npm test` and `npm run typecheck` in `frontend/`. CI runs both on every push and pull request to `develop` and `main`.

## Docs

- [GLOSSARY.md](GLOSSARY.md): domain terms
- [docs/adr/](docs/adr/): architecture decisions
- [docs/roadmap.md](docs/roadmap.md): build stages
- [design-system/barberplug/MASTER.md](design-system/barberplug/MASTER.md): design system (colours, type, components)
