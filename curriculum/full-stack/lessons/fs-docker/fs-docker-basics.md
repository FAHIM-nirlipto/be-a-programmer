---
id: fs-docker-basics
title: "Docker Basics: Images, Containers, Layers, Ports and Volumes"
module: fs-docker
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fs-deployment-basics]
objectives:
  - Explain the difference between an image and a container, and between a container and a virtual machine.
  - Read and write a Dockerfile using FROM, WORKDIR, COPY, RUN, ENV, EXPOSE and CMD/ENTRYPOINT.
  - Order Dockerfile instructions so the layer cache makes rebuilds fast.
  - Publish ports and keep data in volumes with docker run.
challenges: [fs-docker-ch-layer-cache, fs-docker-ch-port-mapping]
quiz:
  - type: choice
    question: What is the relationship between an image and a container?
    options:
      - "They are the same thing"
      - "An image is a read-only template; a container is a running (or stopped) instance created from it, with its own writable layer"
      - "A container is a compressed image"
      - "An image is a virtual machine"
    answer: 1
    explanation: Like a class and its objects - one image can start many independent containers.
  - type: output
    question: "In this Dockerfile, the developer edits one source file. Counting the changed COPY step, how many steps have to run again?"
    code: |
      steps = ["FROM node:24-alpine", "WORKDIR /app", "COPY package*.json ./",
               "RUN npm ci", "COPY . .", "RUN npm run build"]
      first_changed = steps.index("COPY . .")
      print(len(steps) - first_changed)
    answer: "2"
    explanation: The source files are only copied by COPY . . - that step and every step after it are rebuilt. npm ci stays cached because package.json did not change.
  - type: choice
    question: "What does docker run -p 8080:80 nginx do?"
    options:
      - "Maps port 8080 inside the container to port 80 on the host"
      - "Publishes container port 80 on host port 8080, so http://localhost:8080 reaches nginx"
      - "Limits nginx to 80 MB of memory"
      - "Starts 8080 copies of nginx"
    answer: 1
    explanation: The format is HOST:CONTAINER. Without -p the container's port is reachable only from other containers on its network.
  - type: choice
    question: You run PostgreSQL in a container, insert data, then docker rm the container and start a new one. Where did the data go?
    options:
      - "It is still there automatically"
      - "It is gone unless the data directory was stored in a volume (or bind mount) that outlives the container"
      - "It moved into the image"
      - "Docker uploaded it to Docker Hub"
    answer: 1
    explanation: A container's writable layer is deleted with the container. Mount a named volume at /var/lib/postgresql/data to keep the database.
  - type: choice
    question: Why is a .dockerignore file important?
    options:
      - "It makes the container start faster at runtime"
      - "It keeps node_modules, target/, .git and .env out of the build context - smaller, faster builds and no leaked secrets"
      - "It lists the ports to ignore"
      - "Docker refuses to build without one"
    answer: 1
    explanation: Everything in the build context is sent to the builder and can be copied by COPY . . - including secrets you never meant to ship.
  - type: output
    question: A container reads files from its own writable layer first, then from the image. What does this print?
    code: |
      image = {"/app/config": "default"}
      container_a = {}
      container_b = {}
      container_a["/app/config"] = "changed"

      read = lambda layer, path: layer.get(path, image[path])
      print(read(container_a, "/app/config"), read(container_b, "/app/config"), image["/app/config"])
    answer: "changed default default"
    explanation: A change stays in that container's own writable layer. The image is read-only and the second container still sees the original.
  - type: choice
    question: A Dockerfile has `RUN rm .env` after `COPY . .`. Is the secret gone from the image?
    options:
      - "Yes, rm deletes it completely"
      - "No, the file is still stored in the earlier COPY layer; it must be kept out with .dockerignore"
      - "Yes, because layers are merged and deleted files are erased"
      - "No, because RUN commands are not executed during a build"
    answer: 1
    explanation: Layers are added, never edited. A later step only hides the file, and anyone with the image can read the earlier layer.
exercise:
  prompt: >
    Complete `docker_run(cfg)` so it builds the command for a development PostgreSQL container. Order: `docker run -d
    --name <name>`, then one `-p HOST:CONTAINER` per port, then one `-e KEY=value` per variable sorted by key, then
    one `-v VOLUME:PATH` per volume, and finally the image. The starter has three mistakes.
  language: python
  starter: |
    def docker_run(cfg):
        parts = ["docker", "run", "-d", cfg["image"], "--name", cfg["name"]]
        for host, container in cfg["ports"]:
            parts += ["-p", f"{container}:{host}"]
        for key, value in cfg["env"].items():
            parts += ["-e", f"{key}={value}"]
        for volume, path in cfg["volumes"]:
            parts += ["-v", f"{volume}:{path}"]
        return " ".join(parts)


    cfg = {
        "name": "shop-db",
        "image": "postgres:17",
        "ports": [(5433, 5432)],
        "env": {"POSTGRES_PASSWORD": "devpass", "POSTGRES_DB": "shop"},
        "volumes": [("shop-data", "/var/lib/postgresql/data")],
    }
    print(docker_run(cfg))
  expectedOutput: "docker run -d --name shop-db -p 5433:5432 -e POSTGRES_DB=shop -e POSTGRES_PASSWORD=devpass -v shop-data:/var/lib/postgresql/data postgres:17"
  hint: "Docker reads options until it meets the image name, so the image must come last. -p is HOST:CONTAINER. Loop over sorted(cfg['env']) to get a stable order."
  solution: |
    def docker_run(cfg):
        parts = ["docker", "run", "-d", "--name", cfg["name"]]
        for host, container in cfg["ports"]:
            parts += ["-p", f"{host}:{container}"]
        for key in sorted(cfg["env"]):
            parts += ["-e", f"{key}={cfg['env'][key]}"]
        for volume, path in cfg["volumes"]:
            parts += ["-v", f"{volume}:{path}"]
        parts.append(cfg["image"])
        return " ".join(parts)


    cfg = {
        "name": "shop-db",
        "image": "postgres:17",
        "ports": [(5433, 5432)],
        "env": {"POSTGRES_PASSWORD": "devpass", "POSTGRES_DB": "shop"},
        "volumes": [("shop-data", "/var/lib/postgresql/data")],
    }
    print(docker_run(cfg))
---

## Why it matters

"It works on my machine" usually means "my machine has Java 21, PostgreSQL 17, the right environment variables and
a folder nobody else has". **Docker** packages an application *together with* everything it needs to run - the
runtime, system libraries, files and start command - into one **image** that runs the same way on your laptop, a
teammate's Windows PC, the CI runner and the production server. Most companies deploy containers today, and
"Dockerise this app" is one of the first tasks given to new full stack developers.

## The simple explanation

* An **image** is a read-only template: a filesystem snapshot plus metadata (which command to start, which port the
  app uses). You build it from a recipe called a **Dockerfile**, or pull it from a registry such as Docker Hub.
* A **container** is a running instance of an image. It gets a thin **writable layer** on top of the image, its own
  process space and network address. Start ten containers from one image and you get ten isolated copies.
* Containers are not virtual machines. A VM emulates a whole computer with its own operating system kernel; a
  container shares the host's kernel and only isolates processes, so it starts in about a second and uses far less
  memory. (On Windows and macOS, Docker Desktop runs a small Linux VM to provide that kernel.)

An image is built from **layers**. Each Dockerfile instruction that changes files (`COPY`, `RUN`, `ADD`) adds a layer.
Docker caches layers: when you rebuild, a step is reused if the instruction and its inputs are unchanged **and**
every step before it was reused. The first changed step - and everything after it - is rebuilt.

```text
  Dockerfile                          layers (bottom = first)
  FROM eclipse-temurin:21-jre   -->   [ base image: Ubuntu + Java 21 runtime ]   shared, downloaded once
  WORKDIR /app                  -->   [ /app directory          ]
  COPY target/shop.jar app.jar  -->   [ app.jar (45 MB)          ]  <- changes on every code change
  EXPOSE 8080                         (metadata only)
  CMD ["java","-jar","app.jar"]       (metadata only)
```

Two more ideas complete the picture:

* **Ports**: a container has its own network. `-p 8080:80` publishes container port 80 on host port 8080
  (`HOST:CONTAINER`). `EXPOSE` in a Dockerfile only *documents* the port; it publishes nothing.
* **Volumes**: the writable layer dies with the container. Data that must survive - a database's files, uploaded
  images - goes into a **named volume** (`-v pgdata:/var/lib/postgresql/data`) managed by Docker, or a **bind
  mount** of a host folder (`-v ./uploads:/app/uploads`), handy for development.

## Real-world analogy

An image is a frozen ready-meal packed in a factory: recipe, ingredients and cooking instructions sealed together.
A container is one of those meals heated and on a plate - you can heat a hundred identical meals from the same
recipe, and eating one does not change the others. Layers are like the meal being assembled on a production line:
if only the sauce changes, the factory does not regrow the rice; it reuses everything up to the sauce station and
redoes the steps after it. A volume is the customer's own lunch box - it stays when the plate is thrown away.

## Code example

A Dockerfile for a Node.js API, ordered for good caching (configuration, not runnable here):

```dockerfile norun
# small official base image with Node 24
FROM node:24-alpine
# all following paths are relative to /app
WORKDIR /app
# dependencies first: this layer stays cached until the lock file changes
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
# source code changes often, so it comes late
COPY src ./src
ENV NODE_ENV=production
# documentation for humans and tools - it does not publish anything
EXPOSE 3000
# do not run as root
USER node
# exec (JSON) form: the app receives stop signals directly
CMD ["node", "src/server.js"]
```

(Comments in a Dockerfile must be on their own line starting with `#` - a `#` after an instruction is passed to the
instruction as an argument.)

```bash norun
docker build -t shop-api:1.0.0 .                 # build an image from the Dockerfile in this folder
docker run -d --name api -p 3000:3000 \
  -e DATABASE_URL=postgresql://db:5432/shop shop-api:1.0.0
docker ps                                        # running containers
docker logs -f api                               # stdout of the container
docker exec -it api sh                           # a shell inside the running container
docker stop api && docker rm api                 # stop and delete the container (image stays)
```

Why does cache order matter so much? This runnable model gives every layer an id computed from its parent's id, its
instruction and the files it copies - the same idea Docker uses - and builds twice, the second time after one source
file changed:

```python
import hashlib


def build(steps, files, cache):
    parent = "base"
    for step in steps:
        copied = ""
        if step.startswith("COPY"):
            src = step.split()[1]
            copied = "".join(f"{name}={body};" for name, body in sorted(files.items())
                             if src == "." or name == src or name.startswith(src + "/"))
        layer_id = hashlib.sha256(f"{parent}|{step}|{copied}".encode()).hexdigest()[:10]
        print(f"  {'CACHED ' if layer_id in cache else 'BUILD  '}{layer_id}  {step}")
        cache.add(layer_id)
        parent = layer_id


good = ["FROM node:24-alpine", "WORKDIR /app", "COPY package.json", "RUN npm ci", "COPY src", "CMD node src/server.js"]
bad = ["FROM node:24-alpine", "WORKDIR /app", "COPY .", "RUN npm ci", "CMD node src/server.js"]
v1 = {"package.json": "deps-v1", "src/server.js": "hello"}
v2 = {"package.json": "deps-v1", "src/server.js": "hello, world"}    # one source edit

for name, steps in (("good order", good), ("bad order", bad)):
    cache = set()
    print(name, "- first build")
    build(steps, v1, cache)
    print(name, "- after editing src/server.js")
    build(steps, v2, cache)
```

## Step-by-step walkthrough

1. `FROM` picks the base image. Prefer official, specific tags (`node:24-alpine`, `eclipse-temurin:21-jre`) over
   `latest`, so builds are reproducible.
2. `WORKDIR` creates and enters a directory; later `COPY` and `RUN` paths are relative to it.
3. Copying only `package.json` and the lock file *before* `npm ci` is the key caching trick: the slow install step
   is reused until dependencies actually change. In the model, the good order rebuilds only `COPY src` and `CMD` after
   a code edit, while the bad order reinstalls every dependency.
4. Each layer id depends on its parent's id - that is why a change ripples down to every later step, even steps
   such as `CMD` that did not change themselves.
5. `ENV` sets defaults inside the image; real secrets are passed at run time with `-e` or an env file, never baked
   into the image, because anyone who can pull the image can read its layers.
6. `USER node` drops root privileges. `CMD` in JSON (exec) form runs the process directly as PID 1, so
   `docker stop` can shut it down gracefully.
7. In `docker run`, `-d` runs in the background, `--name` gives a handy name, `-p` publishes the port, `-e` sets an
   environment variable, and the image name comes last.

## Another worked example

The first model was about building images. This one is about **running** containers: what survives when a container
is removed. An upload service writes one file into its writable layer and one into a volume.

```python
class Docker:
    def __init__(self):
        self.volumes = {}
        self.containers = {}

    def run(self, name, mounts=None):
        if name in self.containers:
            raise ValueError(f"name {name!r} is already in use")
        mounts = mounts or {}
        for volume in mounts.values():
            self.volumes.setdefault(volume, {})
        self.containers[name] = {"layer": {}, "mounts": mounts}

    def target(self, name, path):
        box = self.containers[name]
        for folder, volume in box["mounts"].items():
            if path.startswith(folder + "/"):
                return self.volumes[volume]
        return box["layer"]

    def write(self, name, path, data):
        self.target(name, path)[path] = data

    def read(self, name, path):
        return self.target(name, path).get(path, "(missing)")

    def rm(self, name):
        del self.containers[name]


d = Docker()
mounts = {"/app/uploads": "uploads-data"}
d.run("web", mounts)
d.write("web", "/app/uploads/photo.jpg", "cat picture")
d.write("web", "/app/cache.txt", "temporary")
try:
    d.run("web", mounts)
except ValueError as e:
    print("error:", e)

d.rm("web")
d.run("web", mounts)
print(d.read("web", "/app/uploads/photo.jpg"))
print(d.read("web", "/app/cache.txt"))
```

What is new here:

* A volume is stored **outside** the container, so removing the container leaves it untouched.
* The mount path decides where a write goes: paths under `/app/uploads` land in the volume, everything else in the
  writable layer.
* Container names are unique. A second `docker run --name web` fails until the old one is removed.
* The output is `error: name 'web' is already in use`, then `cat picture`, then `(missing)`.

## Common mistakes

* **`COPY . .` before installing dependencies** - every code change reinstalls everything.
* **No `.dockerignore`**: `node_modules`, `target/`, `.git` and `.env` end up in the build context, making builds
  slow and leaking secrets into the image.
* **Writing important data inside the container** without a volume, then losing it on `docker rm`.
* **Confusing `-p` order** - it is `HOST:CONTAINER`. And `EXPOSE` alone publishes nothing.
* **Connecting to `localhost` from inside a container** to reach another container or the host. Inside a container,
  `localhost` is the container itself; use the other container's name on a shared network (or
  `host.docker.internal` for the host on Docker Desktop).
* **Using `latest` tags** and **running as root** in production images.
* **Shell-form `CMD node server.js`** - the app runs under `/bin/sh`, may not receive SIGTERM, and is killed after
  the 10-second timeout instead of shutting down cleanly.

## Try it yourself

Work with the two Python models.

1. **A new dependency.** In the build model, change `package.json` in `v2` to `"deps-v2"`. *Expected:* in the good
   order, everything from `COPY package.json` downwards says `BUILD`, and only the first two steps are `CACHED`.
2. **No volume.** Call `d.run("web")` without mounts, write the photo, remove the container and run it again.
   *Expected:* reading the photo prints `(missing)`.
3. **Two containers, one volume.** Run `worker` with `{"/data": "uploads-data"}`, write `/data/note.txt` from it,
   remove `worker` and print `d.volumes["uploads-data"]`. *Expected:* the dictionary holds both the photo written by
   `web` and the note written by `worker`.

Before you remove any real container, ask where its data lives.

## Mini assignment

Install Docker Desktop (or Docker Engine on Linux). Run `docker run --rm -p 8080:80 nginx:1.27-alpine` and open
`http://localhost:8080`. Then write a Dockerfile for a small backend of yours, add a `.dockerignore`, build it twice
and note which steps say `CACHED`. Change one source file, rebuild, and check that dependency installation is still
cached. Finally run PostgreSQL with a named volume, create a table, remove the container, start a new one with the
same volume and confirm the table survived.

## Summary

* An **image** is a layered, read-only template; a **container** is an isolated running instance with a writable layer.
* A Dockerfile is the recipe: `FROM`, `WORKDIR`, `COPY`, `RUN`, `ENV`, `EXPOSE`, `USER`, `CMD`.
* The layer cache reuses steps until the first change; put rarely changing steps (dependencies) before often
  changing ones (source code).
* `-p HOST:CONTAINER` publishes ports; volumes keep data beyond the life of a container.
* Next: multi-stage builds for real Spring Boot and Vite apps, and running the whole stack with **Docker Compose**.
