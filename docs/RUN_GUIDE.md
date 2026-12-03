# Run Guide — Windows, macOS, Linux

How to get Be A Programmer running on your own computer, start it, stop it, and update it after a `git pull`.

| | |
|---|---|
| App (open this) | http://localhost:5178 |
| Backend API | http://localhost:8095 |
| API docs | http://localhost:8095/swagger-ui.html |
| Demo accounts | `learner / learner12345` · `admin / admin12345` (or create your own) |
| Your data | `backend/data/` (H2 database file, survives restarts and updates) |
| Repository | https://github.com/FAHIM-nirlipto/be-a-programmer |

---

## 1. What you need

| Tool | Version | Why |
|---|---|---|
| JDK | **21** | runs the backend, Java exercises |
| Maven | 3.9+ | builds the backend |
| Node.js | 20+ (LTS) | runs the frontend, JavaScript exercises |
| Python | 3.12+ (optional) | Python and SQL exercises — without it they show "runtime not available" |
| Git | any | download and update the code |

No database server, no Docker and no API key are needed. The AI mentor works offline out of the box.

### Windows

Open **PowerShell** and run:

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Git.Git
```

Maven: download the **Binary zip** from https://maven.apache.org/download.cgi, unzip it (for example to
`C:\tools\apache-maven-3.9.9`) and add its `bin` folder to your **PATH**
(Start → "Edit the system environment variables" → Environment Variables → Path → New).

> Tip: a portable JDK in `%USERPROFILE%\tools\jdk-21*` and Maven in `%USERPROFILE%\tools\apache-maven-*` are
> detected automatically by the scripts — no PATH change needed.

Close and reopen PowerShell, then check: `java -version`, `mvn -v`, `node -v`, `python --version`.

### macOS

Install [Homebrew](https://brew.sh) if you do not have it, then:

```bash
brew install openjdk@21 maven node python git
echo 'export PATH="$(brew --prefix openjdk@21)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Check: `java -version` must say **21**.

### Linux (Ubuntu / Debian)

```bash
sudo apt update
sudo apt install -y openjdk-21-jdk maven python3 git curl
# Node.js 20 LTS (the apt version is often too old):
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Fedora: `sudo dnf install java-21-openjdk-devel maven nodejs python3 git`.
More detail: [LINUX_SETUP.md](LINUX_SETUP.md).

---

## 2. Download the code

```bash
git clone https://github.com/FAHIM-nirlipto/be-a-programmer.git
cd be-a-programmer
```

---

## 3. First-time setup (once)

Setup checks your tools, builds the backend, installs the frontend and creates `.env`. It takes 3–5 minutes the
first time (it downloads dependencies).

| OS | Do this |
|---|---|
| Windows | double-click **`setup.bat`** |
| macOS | `./setup.sh` in Terminal (or just skip it — the On button runs it for you the first time) |
| Linux | `./setup.sh` |

---

## 4. Start and stop

### Windows

| | |
|---|---|
| Start | double-click **`start.bat`** — the browser opens when it is ready |
| Stop | press **Ctrl+C** in that window, or close it |

> `BeAProgrammer-On.cmd` / `BeAProgrammer-Off.cmd` only work on the original development PC (they need
> `F:\local-dev`). On any other Windows PC use `start.bat`.

### macOS

| | |
|---|---|
| Start | double-click **`BeAProgrammer-On.command`** in Finder |
| Stop | double-click **`BeAProgrammer-Off.command`** |

The app keeps running in the background after the Terminal window closes. From Terminal instead:

```bash
./BeAProgrammer-On.command
./BeAProgrammer-Off.command
```

Or the classic way: `./start.sh` (stops with **Ctrl+C**).

### Linux

| | |
|---|---|
| Start | `./start.sh` |
| Stop | **Ctrl+C** in that terminal |

### Emergency stop (if a stop button did not work)

macOS / Linux:

```bash
kill $(lsof -tiTCP:8095 -sTCP:LISTEN) $(lsof -tiTCP:5178 -sTCP:LISTEN)
```

Windows (PowerShell):

```powershell
Get-NetTCPConnection -LocalPort 8095,5178 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

The first backend start can take 1–2 minutes. That is normal.

---

## 5. Updating after `git pull`

The start scripts only build the backend when it has **never** been built. After pulling new code you must run
setup again, otherwise the old backend keeps running.

1. Stop the app (section 4).
2. Pull and rebuild:

   | OS | Commands |
   |---|---|
   | Windows | `git pull`, then double-click `setup.bat` |
   | macOS / Linux | `git pull && ./setup.sh` |

3. Start it again.

Your progress and accounts in `backend/data/` are kept.

---

## 6. Optional settings (`.env`)

Setup copies `.env.example` to `.env`. Everything is optional; uncomment a line to use it. Common ones:

```properties
# Use a local AI model (free, private): install Ollama, run `ollama pull llama3.2`, then
AI_PROVIDER=ollama
OLLAMA_MODEL=llama3.2

# Or any OpenAI-compatible API
# AI_PROVIDER=openai
# OPENAI_API_KEY=...

# Use PostgreSQL instead of the built-in H2 file
# SPRING_PROFILES_ACTIVE=postgres
# DB_URL=jdbc:postgresql://localhost:5432/beaprogrammer
```

Restart the app after changing `.env`. Never commit `.env` — it is git-ignored.

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| `Java 21+ required` | `java -version` shows an older JDK. Install JDK 21 and put it first on PATH (macOS: the `export PATH` line above). |
| `mvn` / `node` not found | Install it, then **open a new terminal** so PATH is reloaded. |
| `Port 8095 / 5178 is already in use` | The app is already running, or something else uses the port. Use the emergency stop (section 4). |
| macOS: "cannot be opened because it is from an unidentified developer" | Right-click the `.command` file → **Open** → Open. Only needed once. |
| macOS/Linux: `Permission denied` | `chmod +x setup.sh start.sh BeAProgrammer-On.command BeAProgrammer-Off.command` |
| `bash\r: No such file or directory` | Line endings were converted. Run `git config core.autocrlf false`, delete the folder and clone again. |
| Python / SQL exercises say "runtime not available" | Install Python 3 and restart the app. |
| Backend does not start | Read the last lines of `backend/run.log`. |
| New changes not showing after `git pull` | You skipped the rebuild — see section 5. |
| Start over with an empty database | Stop the app, delete `backend/data/`, start again (demo accounts are recreated). |

More: [TROUBLESHOOTING.md](TROUBLESHOOTING.md) · Docker: [DOCKER_SETUP.md](DOCKER_SETUP.md)
