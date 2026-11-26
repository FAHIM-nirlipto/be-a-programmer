---
id: install-vscode-intellij
title: Install VS Code and IntelliJ IDEA
category: setup-guide
tracks: [fundamentals, java, python, django, full-stack, qa-automation]
languages: [text]
summary: Install and configure Visual Studio Code and IntelliJ IDEA, with the extensions and settings this academy recommends.
---
# Install VS Code and IntelliJ IDEA

You only need one editor to start, but most developers end up using both:

| Tool | What it is | Best for |
|---|---|---|
| **Visual Studio Code** | A free, lightweight code editor that becomes an IDE through extensions | Python, JavaScript/React, quick edits, Markdown, any language |
| **IntelliJ IDEA** | A full Java IDE by JetBrains with deep understanding of Java and Spring | Java, Spring Boot, Maven/Gradle projects |

IntelliJ IDEA used to come as two downloads, Community (free) and Ultimate (paid). JetBrains merged them into
one unified IntelliJ IDEA during the 2025 releases. Either way the core Java, Maven, Gradle and Git features are free, and advanced features such as full Spring and database tooling
need a paid subscription or a free educational licence. Everything in the Java track works with the free features.

## Visual Studio Code

### Install

* **Windows:** `winget install Microsoft.VisualStudioCode`, or the installer from code.visualstudio.com. In the
  installer tick **"Add to PATH"** and the two **"Open with Code"** context-menu options.
* **macOS:** `brew install --cask visual-studio-code`, or download the `.zip`, drag *Visual Studio Code* into
  *Applications*, then run the command palette action **"Shell Command: Install 'code' command in PATH"**.
* **Linux:** install the `.deb` / `.rpm` from the website (it adds Microsoft's repository so updates arrive with
  `apt`/`dnf`), or `sudo snap install code --classic`.

Check from a new terminal: `code --version`. Then `code .` opens the current folder.

### Recommended extensions

Open the Extensions view (Ctrl+Shift+X, Cmd+Shift+X on macOS) and install:

| Extension | Why |
|---|---|
| **Python** (Microsoft) | Running, debugging and choosing the interpreter / virtual environment; installs Pylance for code completion |
| **ESLint** and **Prettier** | Find JavaScript problems and format code consistently |
| **Extension Pack for Java** (Microsoft) | Only if you want to write Java in VS Code too |
| **GitLens** (optional) | Shows who changed each line and when |

### Useful first settings

Open Settings (Ctrl+, / Cmd+,) and search for:

* **Auto Save** -> `afterDelay`, so you never run an old version of a file.
* **Format On Save** -> on.
* **Files: Trim Trailing Whitespace** -> on.

### Shortcuts worth learning first

| Action | Windows / Linux | macOS |
|---|---|---|
| Command palette | Ctrl+Shift+P | Cmd+Shift+P |
| Quick open file | Ctrl+P | Cmd+P |
| Integrated terminal | Ctrl+` | Ctrl+` |
| Go to definition | F12 | F12 |
| Rename symbol everywhere | F2 | F2 |
| Toggle line comment | Ctrl+/ | Cmd+/ |
| Start debugging | F5 | F5 |

For Python: open the command palette, run **"Python: Select Interpreter"** and pick your project's `.venv`.

## IntelliJ IDEA

### Install

The easiest way is the free **JetBrains Toolbox App**, which installs and updates all JetBrains IDEs.
Alternatively:

* **Windows:** `winget install JetBrains.IntelliJIDEA.Community`, or the installer from jetbrains.com/idea
  (tick "Add bin folder to PATH" and ".java" file association).
* **macOS:** `brew install --cask intellij-idea-ce`, or the `.dmg` from the website.
* **Linux:** Toolbox App, `sudo snap install intellij-idea-community --classic`, or extract the `.tar.gz` and run
  `bin/idea.sh`.

Package names may differ after the product unification (the unified edition may be listed without
"Community"); if one is not found, use the Toolbox App or the download page.

### First project

1. Install **JDK 21** first (see the *Install JDK 21 and Maven 3.9* guide), or let IntelliJ download one:
   **File > Project Structure > SDK > Add SDK > Download JDK** and pick version 21.
2. **New Project** > *Java*, build system **Maven**, JDK **21**.
3. To open an existing Maven project, choose **Open** and select the folder containing `pom.xml` - not a single
   file. IntelliJ imports dependencies automatically.

### Shortcuts worth learning first

| Action | Windows / Linux | macOS |
|---|---|---|
| Search everywhere | Shift twice | Shift twice |
| Show quick fixes for the error under the cursor | Alt+Enter | Option+Enter |
| Run | Shift+F10 | Ctrl+R |
| Debug | Shift+F9 | Ctrl+D |
| Reformat code | Ctrl+Alt+L | Cmd+Option+L |
| Rename | Shift+F6 | Shift+F6 |
| Generate (constructor, getters...) | Alt+Insert | Cmd+N |

## Troubleshooting

| Symptom | Fix |
|---|---|
| `code` is not recognized in the terminal | Reinstall with "Add to PATH" (Windows) or run the "Install 'code' command" action (macOS), then open a new terminal. |
| VS Code runs the wrong Python | "Python: Select Interpreter" and choose the `.venv` of your project. |
| IntelliJ shows red imports everywhere in a Maven project | Open the Maven tool window and click *Reload All Maven Projects*; check the project SDK is 21. |
| "Project JDK is not defined" | File > Project Structure > Project > SDK: choose or download JDK 21. |
