# Windows Setup (Windows 10/11)

Total time: about 20-30 minutes, mostly downloads.

## 1. Install the tools

**Option A - winget** (built into Windows 11). Open *PowerShell* and run:

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
winget install Apache.Maven          # if this id is not found: use Option B for Maven
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Git.Git
```

Close and reopen PowerShell, then check:

```powershell
java -version      # openjdk version "21..."
mvn -v             # Apache Maven 3.9...
node --version     # v20 or newer
python --version   # Python 3.12 or newer
```

**Option B - manual downloads**

1. **JDK 21:** https://adoptium.net → Temurin 21 (LTS) → Windows x64 `.msi`. In the installer, enable *Set JAVA_HOME*
   and *Add to PATH*.
2. **Maven:** https://maven.apache.org/download.cgi → *Binary zip archive*. Unzip it to, for example,
   `C:\tools\apache-maven-3.9.9`, then add `C:\tools\apache-maven-3.9.9\bin` to PATH (Start → "Edit the system
   environment variables" → Environment Variables → Path → New).
3. **Node.js:** https://nodejs.org → LTS installer.
4. **Python:** https://www.python.org/downloads/ → tick **"Add python.exe to PATH"** in the first installer screen.

> Portable installs also work. `scripts\env.ps1` automatically finds a JDK in `%USERPROFILE%\tools\jdk-21*` and
> Maven in `%USERPROFILE%\tools\apache-maven-*`.

## 2. Get the code

```powershell
git clone <repository-url> be-a-programmer
cd be-a-programmer
```

(Or download the ZIP and extract it.) Avoid paths with non-English characters.

## 3. Set up and start

Double-click **`setup.bat`** once, then **`start.bat`**. Or from PowerShell:

```powershell
.\setup.bat
.\start.bat
```

Your browser opens http://localhost:5178. Keep the start window open while you learn, and close it to stop.

## Windows-specific notes

- **"running scripts is disabled on this system":** the `.bat` files already pass `-ExecutionPolicy Bypass`. If you
  run `.ps1` files directly, use `powershell -ExecutionPolicy Bypass -File scripts\start.ps1`.
- **Python opens the Microsoft Store:** turn off the alias in *Settings → Apps → Advanced app settings → App
  execution aliases* (python.exe / python3.exe), then install Python from python.org.
- **Firewall prompt for Java/Node:** you may allow *private networks* only. Everything runs on localhost.
- **Antivirus slowness:** the first build and the first code runs can be slow while files are scanned. Excluding
  the project folder speeds this up (optional).
- **Ports 8095/5178 already in use:** see [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
