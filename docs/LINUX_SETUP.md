# Linux Setup (Ubuntu/Debian; notes for Fedora/Arch)

## 1. Install the tools

```bash
sudo apt update
sudo apt install -y openjdk-21-jdk maven python3 python3-venv git curl
# Node.js 22 LTS (the distro package is often too old):
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

- **Fedora:** `sudo dnf install java-21-openjdk-devel maven nodejs python3 git`
- **Arch:** `sudo pacman -S jdk21-openjdk maven nodejs npm python git`
- **macOS (Homebrew):** `brew install --cask temurin@21 && brew install maven node python@3.12 git`

Check the versions:

```bash
java -version && mvn -v && node --version && python3 --version
```

You need Java 21+, Maven 3.9+, Node 20+ and Python 3.12+. If `mvn -v` shows a different Java, set
`export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64`.

## 2. Get the code, set up, start

```bash
git clone <repository-url> be-a-programmer && cd be-a-programmer
chmod +x setup.sh start.sh
./setup.sh
./start.sh            # opens http://localhost:5178 ; Ctrl+C stops everything
```

## 3. Optional

- **Container isolation for code runs:** install Docker (`sudo apt install docker.io`, then add yourself to the
  `docker` group and log out/in). Then set `EXECUTION_MODE=docker` in `.env`, and pre-pull the images:
  `docker pull eclipse-temurin:21-jdk python:3.12-slim node:22-slim`.
- **Local AI mentor:** `curl -fsSL https://ollama.com/install.sh | sh`, then `ollama pull llama3.2`, then set
  `OLLAMA_MODEL=llama3.2` in `.env`.
- **PostgreSQL:** `sudo apt install postgresql`. Create the user and database, then set
  `SPRING_PROFILES_ACTIVE=postgres` and the `DB_*` variables in `.env`.
