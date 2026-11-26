---
id: install-jdk-maven
title: Install JDK 21 and Maven 3.9
category: setup-guide
tracks: [fundamentals, java, full-stack, qa-automation]
languages: [java, bash, powershell]
summary: Install the Java 21 JDK and Apache Maven 3.9 on Windows, Linux and macOS, set JAVA_HOME and PATH, and verify both.
---
# Install JDK 21 and Maven 3.9

The Java track uses **JDK 21** (the current long-term-support release used by Spring Boot 3.5) and
**Apache Maven 3.9.x**. You need the **JDK** (Development Kit, which includes the `javac` compiler), not only a
JRE. Any OpenJDK build works; this guide uses **Eclipse Temurin** (from adoptium.net) because it is free and
available everywhere. Amazon Corretto, Microsoft Build of OpenJDK, Azul Zulu and Oracle JDK 21 are equally fine.

Two environment variables matter:

* `JAVA_HOME` - the JDK's main folder (the one that *contains* `bin`). Maven, Gradle and IDEs read it.
* `PATH` - must include `JAVA_HOME/bin` and Maven's `bin` folder so the terminal finds `java`, `javac` and `mvn`.

## Windows

### JDK 21

1. Download the **Temurin 21 (LTS) Windows x64 `.msi`** from adoptium.net.
2. In the installer, enable **"Set JAVA_HOME variable"** and **"Add to PATH"** (both are options in the feature
   list - click each and choose "Will be installed on local hard drive").
3. Alternatively from PowerShell: `winget install EclipseAdoptium.Temurin.21.JDK`.

### Maven 3.9

1. Download the **binary zip** (`apache-maven-3.9.x-bin.zip`) from maven.apache.org.
2. Extract it to a folder without spaces, e.g. `C:\tools\apache-maven-3.9.x`.
3. Add its `bin` folder to your user PATH. In PowerShell:

   ```powershell
   $mvn = "C:\tools\apache-maven-3.9.x\bin"   # use your real folder name
   $old = [Environment]::GetEnvironmentVariable("Path", "User")
   [Environment]::SetEnvironmentVariable("Path", "$old;$mvn", "User")
   ```

   Or use the GUI: Start menu > "Edit environment variables for your account" > *Path* > *New*.

4. If the JDK installer did not set `JAVA_HOME`, set it yourself (adjust the version folder):

   ```powershell
   [Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-21.0.x-hotspot", "User")
   ```

5. **Close every terminal and open a new one** - and restart your IDE - so they see the new variables.

## macOS

With Homebrew (simplest):

```bash
brew install --cask temurin@21
brew install maven
```

Set `JAVA_HOME` in `~/.zshrc` (the default macOS shell) so every tool agrees on the version:

```bash
echo 'export JAVA_HOME=$(/usr/libexec/java_home -v 21)' >> ~/.zshrc
echo 'export PATH="$JAVA_HOME/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Without Homebrew: install the Temurin 21 `.pkg` from adoptium.net, extract the Maven `bin.tar.gz` into
`~/tools/`, and add `export PATH="$HOME/tools/apache-maven-3.9.x/bin:$PATH"` to `~/.zshrc`.

## Linux

```bash
# Ubuntu 24.04 / Debian 13
sudo apt update
sudo apt install openjdk-21-jdk maven

# Fedora
sudo dnf install java-21-openjdk-devel maven
```

Check `mvn -version` afterwards. If your distribution's Maven package is older than 3.9, install Maven manually:

```bash
mkdir -p ~/tools
tar -xzf apache-maven-3.9.x-bin.tar.gz -C ~/tools
echo 'export PATH="$HOME/tools/apache-maven-3.9.x/bin:$PATH"' >> ~/.bashrc
```

Set `JAVA_HOME` (Debian/Ubuntu path shown; find yours with `readlink -f $(which javac)` and drop `/bin/javac`):

```bash
echo 'export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64' >> ~/.bashrc
echo 'export PATH="$JAVA_HOME/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

If several JDKs are installed, `sudo update-alternatives --config java` (and `--config javac`) chooses the default.

## Verify (all systems)

```bash
java -version
javac -version
mvn -version
```

Expected: `java` and `javac` both report `21.x`, and `mvn -version` reports `Apache Maven 3.9.x` **and**
`Java version: 21...`. If Maven shows a different Java version, your `JAVA_HOME` points at another JDK.

Print the variable to check: `$env:JAVA_HOME` (PowerShell) or `echo $JAVA_HOME` (bash/zsh).

## Smoke test

Save as `Main.java`:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Java " + Runtime.version().feature() + " is ready.");
    }
}
```

```bash
javac Main.java
java Main
```

Since Java 11 you can also run a single file directly with `java Main.java`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `'javac' is not recognized` / `javac: command not found` | Only a JRE is on PATH, or `JAVA_HOME\bin` is missing from PATH. Reinstall the **JDK** and reopen the terminal. |
| `The JAVA_HOME environment variable is not defined correctly` (Maven) | `JAVA_HOME` must be the JDK root, **not** its `bin` folder, and must not end in `\bin`. |
| `release version 21 not supported` during `mvn compile` | Maven runs on an older JDK. Fix `JAVA_HOME`, then check `mvn -version`. |
| `java -version` shows 8 or 17 | An older Java is earlier in PATH. Remove it or move the JDK 21 entry above it. |
| Maven downloads hang behind a company proxy | Configure the proxy in `~/.m2/settings.xml`, or ask IT for the internal Maven mirror. |
