"""Offline contract tests. The only upstream here is a mock on 127.0.0.1."""
import base64
from contextlib import contextmanager, redirect_stderr, redirect_stdout
import hashlib
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from threading import Thread
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch

from guide import Guide, INTRO, TOPICS, compose
from portable import Portable
from serve import Festival, home_policy, intent_from_json

SESSION = "x" * 43  # Synthetic loopback credential.


def message(text):
    return {"type": "message", "stop_reason": "end_turn", "content": [{"type": "text", "text": text}]}


class MockGateway(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_POST(self):
        self.server.seen.append((self.path, self.headers, json.loads(self.rfile.read(int(self.headers["Content-Length"])))))
        data = json.dumps(message(self.server.text)).encode()
        self.send_response(self.server.status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


@contextmanager
def running(server):
    with server:
        thread = Thread(target=server.serve_forever, args=(.02,), daemon=True)
        thread.start()
        try:
            yield server
        finally:
            server.shutdown()
            thread.join(1)


class ServerTests(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.gateway = cls.enterClassContext(running(ThreadingHTTPServer(("127.0.0.1", 0), MockGateway)))
        cls.site = cls.enterClassContext(running(Festival(0, Portable(), "https://festival.example")))

    def setUp(self):
        self.gateway.seen, self.gateway.text, self.gateway.status = [], "DBA", 200
        self.guide = Guide(self.gateway.server_port, SESSION)
        self.site.portable = SimpleNamespace(current=lambda: self.guide)

    def request(self, method="POST", path="/api/guide", body='{"intent":"energy"}', **headers):
        conn = HTTPConnection("127.0.0.1", self.site.server_port, timeout=2)
        try:
            if method == "POST":
                headers.setdefault("Content-Type", "application/json")
            conn.request(method, path, body if method == "POST" else None, headers)
            res = conn.getresponse()
            return res.status, res.headers, res.read()
        finally:
            conn.close()

    def test_all_topics(self):
        self.assertEqual(set(TOPICS), set("program movement sleep nutrition family checkups energy eco venue visit partners contest".split()))
        for intent, (topic, cards) in TOPICS.items():
            with self.subTest(intent=intent):
                code, headers, data = self.request(body=json.dumps({"intent": intent}), Cookie="private-user", Referer="private-user")
                self.assertEqual(code, 200)
                self.assertEqual(headers["Cache-Control"], "no-store")
                self.assertEqual(json.loads(data), {"answer": f"{INTRO}\n1. {cards[3]}\n2. {cards[1]}\n3. {cards[0]}"})
                self.assertNotIn(SESSION, data.decode())
                path, upstream, body = self.gateway.seen[-1]
                self.assertEqual(path, "/v1/messages")
                self.assertEqual(upstream["Authorization"], "Bearer " + SESSION)
                self.assertEqual(upstream["anthropic-version"], "2023-06-01")
                self.assertEqual(body["model"], "open_router/openrouter/free")
                self.assertIs(body["stream"], False)
                self.assertEqual(set(body), {"stream", "model", "system", "max_tokens", "messages"})
                self.assertIn(topic, body["messages"][0]["content"])
                self.assertNotIn("private-user", str(upstream) + str(body))
        self.request()
        self.assertEqual(len(self.gateway.seen), len(TOPICS))

    def test_bad_fields_never_forwarded(self):
        for bad in ('{}', '[]', '"program"', '{"intent":["eco"]}', '{"intent":null}', '{"intent":true}',
                    '{"intent":1}', '{"intent":{"intent":"eco"}}', '{"intent":"Sleep"}', '{"intent":"eco "}',
                    '{"intent":"eco","intent":"venue"}', '{"intent":"eco","mail":"a@example.org"}',
                    '{"intent":"send my phone"}', '{"intent":"eco"}{}', '{"intent":"sleep"', b'\xff'):
            with self.subTest(body=bad):
                with self.assertRaises(ValueError):
                    intent_from_json(bad.encode() if isinstance(bad, str) else bad)
                code, _, data = self.request(body=bad)
                self.assertEqual((code, data), (400, b"{}"))
        self.assertEqual(self.request(body="a" * 65)[0], 413)
        self.assertEqual(self.request(**{"Content-Type": "text/plain"})[0], 415)
        self.assertEqual(self.request(**{"Content-Encoding": "gzip"})[0], 415)
        self.assertEqual(self.request(path="/api/guide?intent=program")[0], 404)
        self.assertEqual(self.gateway.seen, [])

    def test_same_origin(self):
        for headers in [{"Origin": "https://other.example"}, {"Host": "other.example"}, {"Sec-Fetch-Site": "cross-site"}]:
            self.assertEqual(self.request(**headers)[0], 403)
        self.assertEqual(self.gateway.seen, [])
        self.assertEqual(self.request(Host="festival.example", Origin="https://festival.example")[0], 200)

    def test_offline(self):
        self.assertEqual(json.loads(self.request("GET", "/api/guide/status")[2]), {"available": True})
        self.site.portable = Portable()
        self.assertEqual(json.loads(self.request("GET", "/api/guide/status")[2]), {"available": False})
        self.assertEqual(self.request()[0], 503)
        self.assertEqual(self.gateway.seen, [])

    def test_model_content_is_not_relayed(self):
        for bad in ("AA", "A", "ABCD", "AB\nhttps://example.org", "<script>", SESSION, None):
            self.assertIsNone(compose("energy", message(bad)))
        self.assertIsNone(compose("energy", {**message("AB"), "stop_reason": "max_tokens"}))
        self.assertIn("2.", compose("energy", message("AB")))
        self.gateway.text = SESSION
        self.assertEqual(self.request()[::2], (503, b"{}"))
        self.assertEqual(self.request()[0], 503)
        self.assertEqual(len(self.gateway.seen), 1)

    def test_redirect_and_provider_error(self):
        for status in (301, 307, 401, 429, 503):
            self.gateway.status = status
            self.guide = Guide(self.gateway.server_port, SESSION)
            self.assertEqual(self.request()[::2], (503, b"{}"))
        self.assertEqual(len(self.gateway.seen), 5)

    def test_static_scope_and_range(self):
        self.assertEqual(self.request("GET", "/")[0], 200)
        self.assertEqual(self.request("GET", "/cities/moscow/")[0], 200)
        for path in ("/%2e%2e/server/serve.py", "/.env", "/.git/config", "/%00", "/assets/", "/api/guide"):
            self.assertEqual(self.request("GET", path)[0], 404)
        video = "/assets/island-small.mp4"
        status, headers, data = self.request("HEAD", video)
        size = int(headers["Content-Length"])
        self.assertEqual((status, headers["Content-Type"], data), (200, "video/mp4", b""))
        status, headers, data = self.request("GET", video, Range="bytes=0-1")
        self.assertEqual((status, headers["Content-Range"], len(data)), (206, f"bytes 0-1/{size}", 2))
        self.assertEqual(len(self.request("GET", video, Range="bytes=-5")[2]), 5)
        self.assertEqual(self.request("GET", video, Range=f"bytes={size}-")[0], 416)

    def test_eclipse_policy(self):
        def check(policy, source):
            digest = base64.b64encode(hashlib.sha256(source.encode()).digest()).decode()
            self.assertIn("script-src 'self' 'sha256-" + digest + "'", policy.split("; "))
            self.assertNotIn("'unsafe-eval'", policy)

        with TemporaryDirectory() as temp:
            folder = Path(temp)
            self.assertNotIn("sha256-", home_policy(folder))
            (folder / "eclipse-sky.js").write_bytes(b'const a = "</SCRIPT>"\r\n')
            check(home_policy(folder), '\nconst a = "<\\/script>"\n\n')
        _, headers, html = self.request("GET", "/")
        inline = re.search(r'<script data-engine="eclipse-sky">(.*?)</script>', html.decode(), re.S)
        if inline:  # node build.mjs by itself uses an external script.
            check(headers["Content-Security-Policy"], inline[1].replace("\r\n", "\n"))
        _, headers, _ = self.request("GET", "/cities/moscow/")
        self.assertNotIn("sha256-", headers["Content-Security-Policy"])

    def test_festival_card_only(self):
        with TemporaryDirectory() as temp:
            folder = Path(temp)
            for name in ["festival.json", "private.json"]:
                (folder / name).write_text("{}", encoding="utf-8")
            with patch.object(self.site, "dist", folder):
                self.assertEqual(self.request("GET", "/festival.json")[0], 200)
                self.assertEqual(self.request("GET", "/private.json")[0], 404)

    def test_worker_credentials_stay_private(self):
        output = io.StringIO()
        with patch("portable.subprocess.Popen") as start, patch("portable.Thread"), redirect_stdout(output), redirect_stderr(output):
            proc = start.return_value
            proc.stdin = io.BytesIO()
            proc.stdout = io.BytesIO(json.dumps([f"http://127.0.0.1:{self.gateway.server_port}", SESSION]).encode())
            proc.poll.return_value = None
            session = Portable(Path("dummy-install"))
            session._connect()
            self.assertIsNotNone(session.current())
            self.assertNotIn(SESSION, str(start.call_args))
            self.assertNotIn(SESSION, output.getvalue())
            proc.poll.return_value = 1
            self.assertIsNone(session.current())
            session.close()
