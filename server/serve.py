"""Serve the built site and a narrow, same-origin bridge on loopback."""
import argparse
from base64 import b64encode
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import re
from threading import BoundedSemaphore
import sys
from urllib.parse import unquote

from guide import TOPICS
from portable import Portable

DIST = Path(__file__).resolve().parents[1] / "dist"
PUBLIC = {".html", ".css", ".js", ".mjs", ".webp", ".png", ".svg", ".mp4", ".woff",
          ".woff2", ".txt", ".xml", ".ico", ".webm", ".avif", ".jpg", ".jpeg", ".pdf"}
CSP = ("default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; "
       "frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "media-src 'self' blob:; worker-src 'self' blob:")


def home_policy(dist):
    """Pin only the trusted source bundled by build.cjs, never arbitrary inline HTML."""
    sky = dist / "eclipse-sky.js"
    if sky.is_symlink() or not sky.is_file():
        return CSP
    # HTML normalizes newlines before checking CSP. read_text does the same.
    source = re.sub(r"</script", lambda _: r"<\/script", sky.read_text("utf-8"), flags=re.I)
    digest = b64encode(sha256(("\n" + source + "\n").encode()).digest()).decode("ascii")
    return f"{CSP}; script-src 'self' 'sha256-{digest}'"


def intent_from_json(raw):
    def unique(pairs):
        if len(pairs) != 1 or pairs[0][0] != "intent":
            raise ValueError
        return dict(pairs)
    obj = json.loads(raw.decode("utf-8"), object_pairs_hook=unique)
    if not isinstance(obj, dict) or not isinstance(obj["intent"], str) or obj["intent"] not in TOPICS:
        raise ValueError
    return obj["intent"]


def interval(header, size):
    """Single byte ranges for mobile browsers seeking within MP4 files."""
    match = re.fullmatch(r"bytes=([0-9]{0,16})-([0-9]{0,16})", header)
    if not match or not (match[1] or match[2]):
        raise ValueError
    if match[1]:
        start = int(match[1])
        end = min(size - 1, int(match[2])) if match[2] else size - 1
    else:
        start, end = max(0, size - int(match[2])), size - 1
    if start > end:
        raise ValueError
    return start, end


class Handler(BaseHTTPRequestHandler):
    timeout = 10
    server_version = "Festival"
    sys_version = ""

    def log_message(self, *_):
        pass  # Never log IP addresses, URLs, fields or request headers.

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", getattr(self, "policy", CSP))
        super().end_headers()

    def json_reply(self, status, body):
        payload = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(payload)

    def send_error(self, code, message=None, explain=None):
        self.close_connection = True
        self.json_reply(code, {})

    def same_origin(self):
        hosts = self.headers.get_all("Host", [])
        origins = self.headers.get_all("Origin", [])
        site = self.headers.get_all("Sec-Fetch-Site", ["same-origin"])
        return (len(hosts) == 1 and hosts[0] in self.server.origins
                and (not origins or origins == [self.server.origins[hosts[0]]])
                and (site == ["same-origin"] or (self.command == "GET" and site == ["none"])))

    def do_POST(self):
        if self.path != "/api/guide":
            return self.send_error(404)
        if not self.same_origin():
            return self.send_error(403)
        if ("Transfer-Encoding" in self.headers or "Content-Encoding" in self.headers
                or len(self.headers.get_all("Content-Type", [])) != 1
                or not re.fullmatch(r"application/json(?:; *charset=utf-8)?",
                                    self.headers["Content-Type"], re.I | re.ASCII)):
            return self.send_error(415)
        lengths = self.headers.get_all("Content-Length", [])
        if len(lengths) != 1 or not re.fullmatch(r"[1-9][0-9]?", lengths[0]) or int(lengths[0]) > 64:
            return self.send_error(413)
        raw = self.rfile.read(int(lengths[0]))
        try:
            if len(raw) != int(lengths[0]):
                raise ValueError
            intent = intent_from_json(raw)
        except ValueError:
            return self.send_error(400)
        guide = self.server.portable.current()
        answer = guide.answer(intent) if guide else None
        if not answer:
            return self.send_error(503)
        self.json_reply(200, {"answer": answer})

    def do_GET(self):
        if self.path == "/api/guide/status" and self.command == "GET":
            if not self.same_origin():
                return self.send_error(403)
            return self.json_reply(200, {"available": self.server.portable.current() is not None})
        try:
            path = unquote(self.path.partition("?")[0], errors="strict")
            parts = path.strip("/").split("/")
            if (not path.startswith("/") or parts[0] == "api" or any(p.startswith(".") for p in parts)
                    or any(c in path for c in ("\\", ":", "\0"))):
                return self.send_error(404)
            file = self.server.dist.joinpath(*parts)
            if file.is_dir():
                file /= "index.html"
            file = file.resolve(strict=True)
            if (not file.is_relative_to(self.server.dist) or not file.is_file()
                    or (file.suffix not in PUBLIC and file != self.server.dist / "festival.json")):
                return self.send_error(404)
            with file.open("rb") as stream:
                self.send_file(stream, file.stat().st_size, file)
        except (BrokenPipeError, ConnectionResetError):
            return
        except (OSError, ValueError, RuntimeError):
            self.send_error(404)

    do_HEAD = do_GET

    def send_file(self, stream, size, file):
        if file == self.server.dist / "index.html":
            self.policy = home_policy(self.server.dist)
        partial = "Range" in self.headers
        try:
            start, end = interval(self.headers["Range"], size) if partial else (0, size - 1)
        except ValueError:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            return self.end_headers()
        remaining = end - start + 1
        self.send_response(206 if partial else 200)
        if partial:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Type", mimetypes.guess_type(str(file))[0] or "application/octet-stream")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache" if file.suffix in (".html", ".js", ".css") else "public, max-age=3600")
        self.send_header("Content-Length", str(remaining))
        self.end_headers()
        if self.command != "HEAD":
            stream.seek(start)
            while remaining:
                chunk = stream.read(min(65536, remaining))
                if not chunk:
                    break
                self.wfile.write(chunk)
                remaining -= len(chunk)


class Festival(ThreadingHTTPServer):
    def __init__(self, port, portable, origin=None, dist=DIST):
        self.slots = BoundedSemaphore(32)
        self.dist = dist.resolve(strict=True)
        self.portable = portable
        super().__init__(("127.0.0.1", port), Handler)
        self.origins = {f"{name}:{self.server_port}": f"http://{name}:{self.server_port}"
                        for name in ("127.0.0.1", "localhost")}
        if origin:
            self.origins[origin.removeprefix("https://")] = origin

    def process_request(self, request, client_address):
        if self.slots.acquire(blocking=False):
            super().process_request(request, client_address)
        else:
            self.shutdown_request(request)

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.slots.release()

    def handle_error(self, request, client_address):
        # Record exception classes only, never browser details or messages.
        error = sys.exception()
        if not isinstance(error, (ConnectionError, TimeoutError)):
            print("Ошибка обработки запроса", type(error).__name__, file=sys.stderr)


def main():
    parser = argparse.ArgumentParser(description="Сайт фестиваля и локальный адаптер FCC")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--portable", type=Path, help="Каталог установленного FCC-OpenRouter")
    parser.add_argument("--origin", help="HTTPS-адрес сайта за обратным прокси без конечного слеша")
    args = parser.parse_args()
    if args.origin and not re.fullmatch(r"https://[a-z0-9.-]+(?::[0-9]{1,5})?", args.origin):
        parser.error("Укажите HTTPS-адрес сайта без пути.")
    if DIST.is_symlink() or not (DIST / "index.html").is_file():
        parser.error("Не найден dist/index.html. Сначала соберите сайт.")
    if args.portable and args.portable.expanduser().resolve().is_relative_to(DIST):
        parser.error("Храните FCC вне публичного каталога dist.")
    portable = Portable(args.portable)
    try:
        with Festival(args.port, portable, args.origin) as server:
            print(f"Сайт доступен по адресу http://127.0.0.1:{server.server_port}/", flush=True)
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        portable.close()


if __name__ == "__main__":
    main()
