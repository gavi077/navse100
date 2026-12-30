"""Supervise the optional, separately installed FCC 6.20.3 process."""
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
from threading import Thread

# Pin the supplied launcher scripts. Never install packages or launch an agent CLI.
DIGESTS = {
    "install.py": "ad88a0377bfc588a29a2a2cdf33cfbb7c02ad6ae82a89b8182dd1b10f28f6581",
    "private_data.py": "f758b6f72335b3f510342e62542d649316af37ce4104134e7f5a2dd538560c38",
    "gateway.py": "da8f06b872f32052705e37f44c03647e2830fbd4fe3e48281260c18f18c3d395",
}


def worker(folder):
    # Session credentials may travel only through anonymous pipes to the parent.
    if sys.version_info[:3] != (3, 14, 10) or not sys.flags.isolated:
        return
    if not all(stat.S_ISFIFO(os.fstat(fd).st_mode) for fd in (0, 1)):
        return
    if sys.stdin.buffer.readline(16) != b"guide-v1\n":
        return
    with os.fdopen(os.dup(1), "wb") as reply:
        os.dup2(2, 1)  # Discard any third-party diagnostic output via DEVNULL.
        if os.name != "nt":
            os.umask(0o077)
        for name, digest in DIGESTS.items():
            if hashlib.sha256((folder / name).read_bytes()).hexdigest() != digest:
                return
        sys.path.append(str(folder))
        import install
        if not install.ready():
            return
        import private_data
        if not private_data.KEY.is_file():
            return
        key = private_data.read_key()
        import gateway
        with gateway.isolated_session(), gateway.gateway(key) as (root, token):
            reply.write(json.dumps([root, token]).encode() + b"\n")
            reply.flush()
            sys.stdin.buffer.read(1)  # EOF on parent shutdown releases the FCC session.


class Portable:
    """No credentials in command-line arguments, environment or the web root."""

    def __init__(self, folder=None):
        self.proc = None
        self.guide = None
        if folder is None:
            return
        runtime = Path.home() / ".fcc-openrouter/v6.20.3/env"
        python = runtime / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
        allowed = ("PATH", "HOME", "USERPROFILE", "SYSTEMROOT", "TEMP", "TMP", "TMPDIR",
                   "LANG", "LC_ALL", "APPDATA", "LOCALAPPDATA", "WINDIR")
        try:
            self.proc = subprocess.Popen(
                [str(python), "-I", "-B", "-X", "utf8", str(Path(__file__).resolve()),
                 str(folder.expanduser().resolve())],
                stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                env={k: v for k, v in os.environ.items() if k.upper() in allowed},
                cwd=runtime,
            )
        except OSError:
            print("Среда FCC недоступна. Гид работает автономно.", file=sys.stderr)
            return
        Thread(target=self._connect, daemon=True).start()

    def _connect(self):
        from guide import Guide
        try:
            self.proc.stdin.write(b"guide-v1\n")
            self.proc.stdin.flush()
            root, token = json.loads(self.proc.stdout.readline(256))
            match = re.fullmatch(r"http://127\.0\.0\.1:([0-9]{1,5})", root)
            if not match or not 1 <= int(match[1]) <= 65535 or not re.fullmatch(r"[\w-]{43}", token, re.ASCII):
                raise ValueError
            self.guide = Guide(int(match[1]), token)
            print("Локальный шлюз FCC подключён.", flush=True)
        except (OSError, ValueError, TypeError):
            print("FCC не ответил. Гид работает автономно.", file=sys.stderr)

    def current(self):
        return self.guide if self.proc and self.proc.poll() is None else None

    def close(self):
        if self.proc:
            try:
                self.proc.stdin.close()
            except OSError:
                pass
            try:
                self.proc.wait(timeout=12)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait()
            self.proc.stdout.close()
        self.guide = None


if __name__ == "__main__" and len(sys.argv) == 2:
    worker(Path(sys.argv[1]))
