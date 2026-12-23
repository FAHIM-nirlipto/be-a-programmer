---
title: "JDK 21 ও Maven 3.9 install করুন"
summary: "Windows, Linux ও macOS-এ Java 21 JDK ও Apache Maven 3.9 install করুন, JAVA_HOME ও PATH সেট করুন এবং দুটোই যাচাই করুন।"
---
# JDK 21 ও Maven 3.9 install করুন

জাভা ট্র্যাক ব্যবহার করে **JDK 21** (বর্তমান long-term-support release, যা Spring Boot 3.5 ব্যবহার করে) এবং
**Apache Maven 3.9.x**। আপনার লাগবে **JDK** (Development Kit, যাতে `javac` compiler থাকে), শুধু JRE নয়। যেকোনো
OpenJDK build-ই চলবে; এই গাইডে **Eclipse Temurin** (adoptium.net থেকে) ব্যবহার করা হয়েছে, কারণ এটি বিনামূল্যে এবং সবখানে
পাওয়া যায়। Amazon Corretto, Microsoft Build of OpenJDK, Azul Zulu এবং Oracle JDK 21 সমানভাবে ভালো।

দুটি environment variable গুরুত্বপূর্ণ:

* `JAVA_HOME` - JDK-র মূল ফোল্ডার (যার **ভেতরে** `bin` আছে)। Maven, Gradle ও IDE-গুলো এটি পড়ে।
* `PATH` - এতে অবশ্যই `JAVA_HOME/bin` ও Maven-এর `bin` ফোল্ডার থাকতে হবে, যাতে terminal `java`, `javac` ও `mvn` খুঁজে পায়।

## Windows

### JDK 21

1. adoptium.net থেকে **Temurin 21 (LTS) Windows x64 `.msi`** download করুন।
2. installer-এ **"Set JAVA_HOME variable"** এবং **"Add to PATH"** চালু করুন (দুটোই feature list-এর option - প্রতিটিতে
   ক্লিক করে "Will be installed on local hard drive" বেছে নিন)।
3. বিকল্প হিসেবে PowerShell থেকে: `winget install EclipseAdoptium.Temurin.21.JDK`।

### Maven 3.9

1. maven.apache.org থেকে **binary zip** (`apache-maven-3.9.x-bin.zip`) download করুন।
2. space নেই এমন একটি ফোল্ডারে extract করুন, যেমন `C:\tools\apache-maven-3.9.x`।
3. এর `bin` ফোল্ডারটি আপনার user PATH-এ যোগ করুন। PowerShell-এ:

   ```powershell
   $mvn = "C:\tools\apache-maven-3.9.x\bin"   # use your real folder name
   $old = [Environment]::GetEnvironmentVariable("Path", "User")
   [Environment]::SetEnvironmentVariable("Path", "$old;$mvn", "User")
   ```

   অথবা GUI ব্যবহার করুন: Start menu > "Edit environment variables for your account" > *Path* > *New*।

4. JDK installer যদি `JAVA_HOME` সেট না করে থাকে, নিজে সেট করুন (version ফোল্ডারের নাম মিলিয়ে নিন):

   ```powershell
   [Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-21.0.x-hotspot", "User")
   ```

5. **সব terminal বন্ধ করে নতুন একটি খুলুন** - এবং আপনার IDE restart করুন - যাতে সেগুলো নতুন variable-গুলো দেখতে পায়।

## macOS

Homebrew দিয়ে (সবচেয়ে সহজ):

```bash
brew install --cask temurin@21
brew install maven
```

`~/.zshrc`-এ (macOS-এর ডিফল্ট shell) `JAVA_HOME` সেট করুন, যাতে সব tool একই version ব্যবহার করে:

```bash
echo 'export JAVA_HOME=$(/usr/libexec/java_home -v 21)' >> ~/.zshrc
echo 'export PATH="$JAVA_HOME/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Homebrew ছাড়া: adoptium.net থেকে Temurin 21 `.pkg` install করুন, Maven `bin.tar.gz` extract করুন `~/tools/`-এ, এবং
`~/.zshrc`-এ `export PATH="$HOME/tools/apache-maven-3.9.x/bin:$PATH"` যোগ করুন।

## Linux

```bash
# Ubuntu 24.04 / Debian 13
sudo apt update
sudo apt install openjdk-21-jdk maven

# Fedora
sudo dnf install java-21-openjdk-devel maven
```

এরপর `mvn -version` দেখুন। আপনার distribution-এর Maven package যদি 3.9-এর চেয়ে পুরোনো হয়, Maven হাতে install করুন:

```bash
mkdir -p ~/tools
tar -xzf apache-maven-3.9.x-bin.tar.gz -C ~/tools
echo 'export PATH="$HOME/tools/apache-maven-3.9.x/bin:$PATH"' >> ~/.bashrc
```

`JAVA_HOME` সেট করুন (Debian/Ubuntu-র path দেখানো হয়েছে; আপনারটি `readlink -f $(which javac)` দিয়ে বের করে
`/bin/javac` অংশটুকু বাদ দিন):

```bash
echo 'export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64' >> ~/.bashrc
echo 'export PATH="$JAVA_HOME/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

একাধিক JDK install করা থাকলে `sudo update-alternatives --config java` (এবং `--config javac`) দিয়ে ডিফল্টটি বেছে নিন।

## যাচাই করুন (সব system-এ)

```bash
java -version
javac -version
mvn -version
```

প্রত্যাশিত: `java` ও `javac` দুটোই `21.x` দেখায়, আর `mvn -version` দেখায় `Apache Maven 3.9.x` **এবং**
`Java version: 21...`। Maven যদি অন্য কোনো Java version দেখায়, তাহলে আপনার `JAVA_HOME` অন্য একটি JDK-কে নির্দেশ করছে।

variable-টি প্রিন্ট করে যাচাই করুন: `$env:JAVA_HOME` (PowerShell) বা `echo $JAVA_HOME` (bash/zsh)।

## Smoke test

`Main.java` নামে save করুন:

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

Java 11 থেকে `java Main.java` দিয়ে একটি একক ফাইল সরাসরিও চালানো যায়।

## সমস্যা সমাধান

| উপসর্গ | সমাধান |
|---|---|
| `'javac' is not recognized` / `javac: command not found` | PATH-এ শুধু JRE আছে, অথবা PATH-এ `JAVA_HOME\bin` নেই। **JDK** আবার install করে terminal নতুন করে খুলুন। |
| `The JAVA_HOME environment variable is not defined correctly` (Maven) | `JAVA_HOME` হতে হবে JDK-র root, তার `bin` ফোল্ডার **নয়**, এবং শেষে `\bin` থাকা চলবে না। |
| `mvn compile`-এর সময় `release version 21 not supported` | Maven পুরোনো JDK-তে চলছে। `JAVA_HOME` ঠিক করে `mvn -version` দেখুন। |
| `java -version` 8 বা 17 দেখায় | PATH-এ পুরোনো Java আগে আছে। সেটি সরান অথবা JDK 21-এর entry তার ওপরে নিন। |
| কোম্পানির proxy-র পেছনে Maven download আটকে থাকে | `~/.m2/settings.xml`-এ proxy configure করুন, অথবা IT-র কাছ থেকে অভ্যন্তরীণ Maven mirror চেয়ে নিন। |
