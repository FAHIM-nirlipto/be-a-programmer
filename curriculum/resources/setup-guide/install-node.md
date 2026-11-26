---
id: install-node
title: Install Node.js (LTS)
category: setup-guide
tracks: [fundamentals, full-stack, qa-automation]
languages: [javascript, bash, powershell]
summary: Install a current Node.js LTS release (20 or newer) with npm on Windows, Linux or macOS, using a version manager or the official installer.
---
# Install Node.js (LTS)

Node.js runs JavaScript outside the browser. You need it for frontend tooling (Vite, React), JavaScript lessons
and test tools such as Playwright. This academy needs **Node 20 or newer**; always pick an **LTS** (long-term
support) release - even-numbered versions such as 22 or 24 - rather than the newest "Current" one. Installing
Node also installs **npm**, its package manager.

## Recommended: use a version manager

Projects often need different Node versions. A version manager lets you switch in one command and avoids
permission problems with global packages.

### Windows - nvm-windows or fnm

```powershell
winget install CoreyButler.NVMforWindows   # then open a NEW terminal
nvm install lts
nvm use lts
```

`fnm` (`winget install Schniz.fnm`) is a fast cross-platform alternative; follow its shell-setup step for PowerShell.

### macOS and Linux - nvm

Install nvm with the one-line script from the official nvm GitHub repository (the README shows the current
version), then open a new terminal:

```bash
nvm install --lts
nvm use --lts
nvm alias default 'lts/*'
```

## Alternative: official installer

* **Windows / macOS:** download the LTS installer from nodejs.org and run it with the default options. On Windows
  keep "Add to PATH" enabled.
* **macOS with Homebrew:** `brew install node@22` (follow the message about adding it to PATH).
* **Linux:** distribution packages are often old. Use nvm above, or the NodeSource repository for your distribution.

## Verify

Open a **new** terminal:

```bash
node --version    # v20.x or higher
npm --version
```

Save as `main.js` and run `node main.js`:

```javascript
const name = "developer";
console.log(`Hello, ${name}! Node ${process.version} is working.`);
```

## Everyday npm commands

| Command | What it does |
|---|---|
| `npm init -y` | Create a `package.json` for a new project |
| `npm install` | Install everything listed in `package.json` (creates `node_modules/`) |
| `npm install express` | Add a dependency |
| `npm install -D vitest` | Add a development-only dependency |
| `npm run dev` | Run the `dev` script defined in `package.json` |
| `npx <tool>` | Run a package's command without installing it globally |

Commit `package.json` and `package-lock.json`; never commit `node_modules/` (put it in `.gitignore`).

## Troubleshooting

| Symptom | Fix |
|---|---|
| `'node' is not recognized` after installing | Open a new terminal. With nvm-windows, run `nvm use lts` once. |
| `npm.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `EACCES: permission denied` on `npm install -g` (Linux/macOS) | Do not use `sudo npm`. Switch to nvm, which installs into your home folder. |
| A project says "requires Node >= 20" | Check `node --version`; with nvm run `nvm install 22` and `nvm use 22`. Many projects include an `.nvmrc` file - run `nvm use` in that folder. |
