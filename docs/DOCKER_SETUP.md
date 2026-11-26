# Docker Setup

> These files are provided and reviewed, but **they have not yet been run** on the machine where the project was
> written (Docker was not installed there). If something fails, please open an issue with the output.

## Whole platform with Docker Compose

```bash
cp .env.example .env              # optional: edit settings
docker compose up --build         # first build takes several minutes
```

Open http://localhost:5178. The frontend container (nginx) serves the app and proxies `/api` to the backend
container.

- The backend image includes JDK 21, Python 3 and Node.js, so all four languages can run.
- Learner code runs in local mode **inside** the unprivileged, resource-limited backend container.
- Data is kept in the `bap-data` volume.

Optional profiles:

```bash
docker compose --profile postgres up --build    # adds PostgreSQL; set SPRING_PROFILES_ACTIVE=postgres + DB_* in .env
docker compose --profile ai up --build          # adds Ollama
docker compose exec ollama ollama pull llama3.2 # then set OLLAMA_MODEL=llama3.2 and OLLAMA_BASE_URL=http://ollama:11434
```

## Only the code runner in Docker (backend on the host)

Run the backend normally and set in `.env`:

```dotenv
EXECUTION_MODE=docker
DOCKER_JAVA_IMAGE=eclipse-temurin:21-jdk
DOCKER_PYTHON_IMAGE=python:3.12-slim
DOCKER_NODE_IMAGE=node:22-slim
```

Pre-pull the images so the first run is fast:

```bash
docker pull eclipse-temurin:21-jdk python:3.12-slim node:22-slim
```

Each compile/run is then a container with no network, a read-only root filesystem, memory/CPU/PID limits and all
capabilities dropped (see [CODE_EXECUTION_SECURITY.md](CODE_EXECUTION_SECURITY.md)). Docker mode adds roughly 1-2
seconds per run for container start-up.

## Production notes

- Set `JWT_SECRET` (32+ random characters) and `SEED_DEMO_USERS=false`.
- Put HTTPS in front of the frontend container (a reverse proxy such as Caddy or Traefik).
- Use the `postgres` profile with a backed-up volume.
- Monitor `GET /actuator/health`.
