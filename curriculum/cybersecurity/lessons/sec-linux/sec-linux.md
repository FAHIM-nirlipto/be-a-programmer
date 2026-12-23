---
id: sec-linux
title: "Linux for Security: Users, Permissions, Processes and Logs"
module: sec-linux
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [sec-networking]
objectives:
  - Explain users, groups, root and the files that store them (/etc/passwd, /etc/shadow, /etc/group).
  - Read rwx permission strings and convert them to octal and back.
  - Explain why SUID files and world-writable files are security risks.
  - Know where Linux keeps authentication and system logs.
challenges: [sec-linux-ch-perm-audit, sec-linux-ch-who-can-read]
quiz:
  - type: output
    question: What does this print?
    code: |
      perms = "rwxr-x---"
      value = {"r": 4, "w": 2, "x": 1, "-": 0}
      print("".join(str(sum(value[c] for c in perms[i:i + 3])) for i in (0, 3, 6)))
    answer: "750"
    explanation: "Owner rwx = 4+2+1 = 7, group r-x = 4+0+1 = 5, others --- = 0."
  - type: output
    question: A user's umask is 027. What permissions does a new file get? What does this print?
    code: |
      umask = 0o027
      print(f"{0o666 & ~umask:03o}")
    answer: "640"
    explanation: New files start from 666 (no execute) and the umask removes bits. 027 removes write from the group and everything from others, leaving rw-r----- = 640.
  - type: choice
    question: A file is owned by alice with permissions ----r--r-- (044). alice tries to read it. What happens?
    options:
      - "Allowed - others can read, and alice is one of the others"
      - "Denied - Linux uses only the owner bits for the owner, and the owner bits are ---"
      - "Allowed - owners can always read their own files"
      - "It depends on the group"
    answer: 1
    explanation: Linux picks exactly one class - owner, else group, else others - and checks only those bits. (alice could chmod the file back, because owners may change permissions.)
  - type: choice
    question: Why is an unexpected SUID-root program a serious finding?
    options:
      - "It makes the disk slower"
      - "It runs with the file owner's privileges (root) no matter who starts it, so any bug in it can give an ordinary user root"
      - "It can only be read by root"
      - "SUID files cannot be deleted"
    answer: 1
    explanation: SUID is legitimate for a few tools (passwd needs to update /etc/shadow) but every SUID-root program is a possible path to privilege escalation. Audit them on your own systems.
  - type: choice
    question: On an Ubuntu server, where would you look first for failed SSH logins?
    options: ["/etc/passwd", "/var/log/auth.log (or the systemd journal)", "/home/root/errors.txt", "/tmp"]
    answer: 1
    explanation: Debian and Ubuntu write authentication events to /var/log/auth.log; Red Hat family systems use /var/log/secure. journalctl shows the same events from the systemd journal.
exercise:
  prompt: >
    New files start with permissions 666 and new directories with 777; the umask removes bits from them. Complete
    the program so it prints the resulting file and directory permissions, as three octal digits, for each umask.
  language: python
  starter: |
    for umask in (0o022, 0o077, 0o027):
        file_mode = 0o666   # TODO: remove the umask bits
        dir_mode = 0o777    # TODO: remove the umask bits
        print(f"umask {umask:03o}: file {file_mode:03o} dir {dir_mode:03o}")
  expectedOutput: |
    umask 022: file 644 dir 755
    umask 077: file 600 dir 700
    umask 027: file 640 dir 750
  hint: "Removing bits is a bitwise AND with the inverted mask: 0o666 & ~umask."
  solution: |
    for umask in (0o022, 0o077, 0o027):
        file_mode = 0o666 & ~umask
        dir_mode = 0o777 & ~umask
        print(f"umask {umask:03o}: file {file_mode:03o} dir {dir_mode:03o}")
---

## Why it matters

Most servers on the internet run Linux, and so do most containers and cloud machines. When an attacker gets a foothold,
their next step is usually to read something they should not (a config file with a database password), write
something they should not (a script that root runs every night), or turn an ordinary account into root. File
permissions and user accounts are what stand in the way. When something goes wrong, the logs are where you find out
what happened. A defender who can read `ls -l` output and knows where `auth.log` lives can spot many problems in
minutes.

## The simple explanation

**Users and groups.** Every process runs as a **user**. Users belong to **groups**, which let several users share
access. The special user **root** (user id 0) can do almost anything. Key files:

* `/etc/passwd` - the list of accounts (name, id, home folder, shell). Readable by everyone; no passwords in it today.
* `/etc/shadow` - the password **hashes**. Readable only by root. If this file is world-readable, that is critical.
* `/etc/group` - groups and their members. Membership of groups like `sudo` or `wheel` means admin rights.

Good practice: log in as a normal user and use `sudo` for the few commands that need root, so actions are logged and
mistakes are smaller.

**Permissions.** `ls -l` shows a 10-character mode string:

```text
  -  rwx  r-x  ---      owner = alice, group = dev
  |   |    |    |
  |   |    |    +-- others (everyone else): nothing
  |   |    +------- group  (members of dev): read and execute
  |   +------------ owner  (alice): read, write, execute
  +---------------- type: - file, d directory, l symbolic link

  r = 4   w = 2   x = 1      rwx = 7   r-x = 5   --- = 0    -> octal 750
```

On a **file**, r means read the content, w means change it and x means run it. On a **directory**, r means list the
names, w means create, rename or delete entries, and x means enter it and reach the files inside.

Linux checks **exactly one** class: if you are the owner, only the owner bits count; otherwise, if you are in the
file's group, only the group bits count; otherwise the others bits. `chmod 640 file` sets the bits; `chown` changes the
owner. The **umask** decides the permissions of new files: a umask of `022` turns 666 into 644.

**Special bits** appear in the execute positions:

* **SUID** (`s` in the owner position, octal 4000) - the program runs as the file's **owner**, whoever starts it.
  `/usr/bin/passwd` is SUID root so users can change their own password. Any bug in a SUID-root program can hand
  out root, so every unexpected one is a finding.
* **SGID** (`s` in the group position, 2000) - runs with the file's group; on directories, new files inherit the group.
* **Sticky** (`t` in the others position, 1000) - on a directory, users can only delete their own files. `/tmp` is
  `drwxrwxrwt`: world-writable but sticky, which is the safe, expected setting.

A **world-writable** file (others have `w`) can be changed by any account on the machine. If root runs it, anyone
can become root.

**Processes.** `ps aux` and `top` list running processes and the user each one runs as. A web server running as root
is a risk: a bug in it gives the attacker root instead of a limited service account.

**Logs.** Most live under `/var/log`: `auth.log` (Debian/Ubuntu) or `secure` (Red Hat family) for logins and sudo,
`syslog` or `messages` for general events, and application folders such as `/var/log/nginx/`. Systems using systemd
also keep a journal you read with `journalctl` (for example `journalctl -u ssh`).

## Real-world analogy

A Linux machine is an office building. Users are employees with ID cards, groups are departments, and root is the
facilities manager with a master key. Permissions are the signs on each door: "owner may enter and change things,
department may look, visitors may not enter". A SUID program is a staff member who carries the master key and will
run errands for anyone - fine if they are careful, dangerous if they can be tricked. The logs are the security desk's
visitor book.

## Code example

Turning `ls -l` style lines into octal and flagging world-writable entries. This reads text only - it does not touch
real files:

```python
LINES = [
    "-rw-r--r-- notes.txt",
    "-rwxr-x--- backup.sh",
    "-rw-rw-rw- config.ini",
    "drwxrwxr-x shared",
]

def to_octal(perms):
    digits = ""
    for i in range(0, 9, 3):
        triplet = perms[i:i + 3]
        value = 0
        if triplet[0] == "r":
            value += 4
        if triplet[1] == "w":
            value += 2
        if triplet[2] == "x":
            value += 1
        digits += str(value)
    return digits

for line in LINES:
    mode, name = line.split(maxsplit=1)
    kind = "directory" if mode[0] == "d" else "file"
    perms = mode[1:]
    warning = "  <-- anyone can write!" if perms[7] == "w" else ""
    print(f"{name:<11} {mode}  {to_octal(perms)}  {kind}{warning}")
```

Output:

```text
notes.txt   -rw-r--r--  644  file
backup.sh   -rwxr-x---  750  file
config.ini  -rw-rw-rw-  666  file  <-- anyone can write!
shared      drwxrwxr-x  775  directory
```

## Step-by-step walkthrough

1. `line.split(maxsplit=1)` separates the mode from the name, and keeps names with spaces intact.
2. `mode[0]` is the type; `mode[1:]` is the nine permission characters.
3. `to_octal` walks the three triplets. Each letter in its fixed position adds 4, 2 or 1, so every triplet becomes one
   digit from 0 to 7.
4. `perms[7]` is the write position of the others triplet (positions 6, 7, 8). If it is `w`, any account on the
   machine can change the file - `config.ini` might hold a database password that anyone can now replace.
5. `shared` is 775: group members may create files in it, others may only list and enter it. Whether that is right
   depends on who is in the group - permissions are only as good as group membership.
6. In real audits you would get this list from your own system with commands such as `ls -l`, or
   `find / -perm -0002 -type f` (world-writable files) and `find / -perm -4000` (SUID files) - run only on machines you
   own or are authorised to audit.

## Common mistakes

* **`chmod 777` to "fix" an error.** It gives every account full control. Find out which user needs access and grant
  exactly that.
* **Secrets in world-readable files.** `.env` files, private keys and backups should be 600 and owned by the service
  user. SSH refuses private keys that others can read, for good reason.
* **Running services as root.** Use a dedicated low-privilege account per service.
* **Forgetting directories.** A file set to 600 inside a world-writable directory (without the sticky bit) can still be
  deleted and replaced by anyone.
* **Ignoring SUID/SGID changes.** A new SUID binary that no package installed is a strong sign of compromise.
* **Not knowing which log to read.** Learn your distribution's paths before an incident, not during one.

## Mini assignment

In a Linux virtual machine of your own (VirtualBox, WSL or a cloud VM you pay for), create two users and a shared
group. Create files with modes 600, 640, 664 and 777 and test which user can read and write each. Then list the SUID
files on the system, look up why each one needs SUID, and find your own failed `su` attempt in the authentication log
or with `journalctl`. Write a short report of what you found.

## Summary

* Every process runs as a user; root (id 0) is all-powerful, so use it rarely and through `sudo`.
* `rwx` per owner, group and others; r=4, w=2, x=1; only one class is checked.
* The umask removes bits from new files (666) and directories (777).
* SUID, SGID and world-writable files are classic privilege-escalation paths - audit them.
* Authentication logs live in `/var/log/auth.log` or `/var/log/secure`, and in the systemd journal.
