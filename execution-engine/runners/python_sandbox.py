"""Bootstrap that runs a learner's Python program inside the local-mode sandbox.

    python -I -B -X utf8 python_sandbox.py main.py

It installs a PEP 578 audit hook BEFORE the learner's code runs that refuses:
  * network access (socket connect/bind/sendto, DNS lookups),
  * starting processes (subprocess, os.system, exec*, spawn*, fork),
  * loading native code through ctypes,
  * writing, deleting or renaming files outside the per-run workspace,
  * reading files outside the workspace and the Python installation (stdlib / site-packages).

IMPORTANT: audit hooks are defence in depth, not a security boundary - determined native-level tricks can bypass
them. They stop accidents and casual abuse in single-user local learning. For untrusted multi-user hosting use
EXECUTION_MODE=docker (see docs/CODE_EXECUTION_SECURITY.md).
"""
import os
import runpy
import sys

WORKSPACE = os.path.realpath(os.getcwd())
READ_ROOTS = [WORKSPACE] + sorted({os.path.realpath(p) for p in
                                   [sys.prefix, sys.base_prefix, sys.exec_prefix, *sys.path] if p})

BLOCKED_EVENTS = (
    "socket.connect", "socket.bind", "socket.sendto", "socket.sendmsg", "socket.getaddrinfo",
    "socket.gethostbyname", "socket.gethostbyaddr",
    "subprocess.Popen", "os.system", "os.exec", "os.spawn", "os.posix_spawn", "os.fork", "os.forkpty",
    "os.startfile", "ctypes.dlopen", "ctypes.dlsym", "ctypes.call_function", "winreg.", "_winapi.CreateProcess",
    "os.kill", "os.chmod", "os.chown", "os.link", "os.symlink", "os.truncate",
)
PATH_WRITE_EVENTS = ("os.remove", "os.rename", "os.rmdir", "os.mkdir", "shutil.rmtree", "shutil.move",
                     "shutil.copyfile", "shutil.copytree")
PATH_READ_EVENTS = ("os.listdir", "os.scandir", "os.chdir", "glob.glob")


class SandboxViolation(PermissionError):
    pass


def _inside(path, roots):
    try:
        real = os.path.realpath(os.fsdecode(path) if not isinstance(path, int) else WORKSPACE)
    except (TypeError, ValueError):
        return False
    return any(real == r or real.startswith(r + os.sep) for r in roots)


def _hook(event, args):
    if event.startswith(BLOCKED_EVENTS):
        raise SandboxViolation(f"Blocked by the learning sandbox: {event} is not allowed in exercises")
    if event == "open" and args:
        path, mode = args[0], args[1] if len(args) > 1 else "r"
        if isinstance(path, int):
            return
        writing = mode is not None and any(c in str(mode) for c in "wax+")
        flags = args[2] if len(args) > 2 and isinstance(args[2], int) else 0
        writing = writing or bool(flags & (os.O_WRONLY | os.O_RDWR | os.O_CREAT | os.O_TRUNC | os.O_APPEND))
        if writing and not _inside(path, [WORKSPACE]):
            raise SandboxViolation("Blocked by the learning sandbox: files may only be written in the working folder")
        if not writing and not _inside(path, READ_ROOTS):
            raise SandboxViolation("Blocked by the learning sandbox: only files in the working folder can be read")
    elif event in PATH_WRITE_EVENTS:
        for p in args:
            if isinstance(p, (str, bytes, os.PathLike)) and not _inside(p, [WORKSPACE]):
                raise SandboxViolation(f"Blocked by the learning sandbox: {event} outside the working folder")
    elif event in PATH_READ_EVENTS and args:
        p = args[0]
        if isinstance(p, (str, bytes, os.PathLike)) and not _inside(p, READ_ROOTS):
            raise SandboxViolation(f"Blocked by the learning sandbox: {event} outside the working folder")


def main():
    if len(sys.argv) < 2:
        print("usage: python_sandbox.py <main.py>", file=sys.stderr)
        return 2
    target = sys.argv[1]
    sys.argv = [target]
    sys.path.insert(0, WORKSPACE)          # -I removed the cwd; multi-file exercises import their siblings
    sys.addaudithook(_hook)                # audit hooks cannot be removed once added
    runpy.run_path(target, run_name="__main__")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except SystemExit:
        raise
    except BaseException:
        # Print a normal traceback but hide this bootstrap's own frames so learners see only their code.
        import traceback
        etype, value, tb = sys.exc_info()
        while tb is not None and tb.tb_frame.f_code.co_filename in (__file__, runpy.__file__):
            tb = tb.tb_next
        traceback.print_exception(etype, value, tb)
        sys.exit(1)
