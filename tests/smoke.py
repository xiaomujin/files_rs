"""Smoke-test a built LocalFiles binary without using its real config or uploads.

python tests/smoke.py target/release/LocalFiles.exe [--dual-stack] [--cert CERT --key KEY]
--dual-stack briefly listens on all interfaces with a fresh random token.
Use a test certificate with 127.0.0.1 in its IP SAN for optional HTTPS checks.
"""

import argparse
import http.client
import json
import secrets
import shutil
import socket
import ssl
import subprocess
import tempfile
import time
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import parse_qs, quote, urlsplit


V4, V6 = "127.0.0.1", "::1"
ORIGIN = "https://client.example"


def free_port(host):
    with socket.socket(socket.AF_INET6 if host == V6 else socket.AF_INET) as sock:
        sock.bind((host, 0))
        return sock.getsockname()[1]


class Client:
    def __init__(self, host, port, context=None):
        self.host, self.port, self.context = host, port, context

    def request(self, method, path, body=None, headers=None, token=None, expect=(200,)):
        if self.context:
            conn = http.client.HTTPSConnection(self.host, self.port, timeout=5, context=self.context)
        else:
            conn = http.client.HTTPConnection(self.host, self.port, timeout=5)
        req_headers = {"Origin": ORIGIN, **(headers or {})}
        if token:
            req_headers["Authorization"] = "Bearer " + token
        try:
            conn.request(method, path, body=body, headers=req_headers)
            res = conn.getresponse()
            data = res.read()
            label = f"{method} {path.partition('?')[0]}"
            assert res.status in expect, f"{label}: expected {expect}, got {res.status}"
            if path.startswith(("/api/", "/storage/")):
                assert res.headers.get("Access-Control-Allow-Origin") == "*", label
                assert "Access-Control-Allow-Credentials" not in res.headers, label
            return res.headers, data
        finally:
            conn.close()

    def api(self, method, path, **kwargs):
        _, raw = self.request(method, "/api/" + path, **kwargs)
        result = json.loads(raw)
        assert result["code"] == 0, f"{method} {path}: code {result['code']}"
        return result["data"]

    def upload(self, name, payload, token):
        body = (f'--test\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\n'
                'Content-Type: application/octet-stream\r\n\r\n').encode() + payload + b"\r\n--test--\r\n"
        headers = {"Content-Type": "multipart/form-data; boundary=test"}
        info = self.api("POST", "upload", body=body, headers=headers, token=token)
        assert info["id"] == name and info["size"] == len(payload)


@contextmanager
def server(exe, bind=V4, token=None, tls=None):
    host = V4 if bind == "*" else bind
    port = free_port(host)
    config = {"bind": bind, "port": port, "storage_path": "./uploads"}
    if token:
        config["auth"] = {"enabled": True, "token": token}
    context = None
    if tls:
        cert, key = tls
        config["tls"] = {"enabled": True, "cert": str(cert), "key": str(key)}
        context = ssl.create_default_context(cafile=str(cert))
    assert bind != "*" or (token and len(token) == 64)
    cfg = exe.parent / "config.json5"
    original = json.dumps(config).encode()
    cfg.write_bytes(original)
    client = Client(host, port, context)
    with subprocess.Popen([str(exe)], cwd=exe.parent, stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL) as proc:
        try:
            deadline = time.monotonic() + 10
            while True:
                if proc.poll() is not None:
                    raise RuntimeError(f"Server exited during startup on {bind}: {proc.returncode}")
                try:
                    state = client.api("GET", "auth/status")
                    assert state["enabled"] is bool(token)
                    break
                except ConnectionRefusedError:
                    if time.monotonic() >= deadline:
                        raise
                    time.sleep(0.05)
            yield client
        finally:
            if proc.poll() is None:
                proc.kill()
            proc.wait(timeout=5)
    assert cfg.read_bytes() == original, "Existing configuration was rewritten"


def check_invalid(exe):
    cfg = exe.parent / "config.json5"
    base = {"bind": V4, "port": free_port(V4), "storage_path": "./uploads"}
    for invalid in ("{broken", json.dumps({**base, "auth": {"enabled": True, "token": ""}}),
                    json.dumps({**base, "auth": {"enabled": True, "token": "x" * 31}}),
                    json.dumps({**base, "auth": {"enable": True}}),
                    json.dumps({**base, "tls": {"enabled": True, "cert": "missing", "key": "missing"}})):
        cfg.write_bytes(invalid.encode())
        proc = subprocess.run([str(exe)], cwd=exe.parent, timeout=5,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        assert proc.returncode != 0, "Invalid configuration must fail startup"
        assert cfg.read_bytes() == invalid.encode(), "Invalid configuration was overwritten"


def check_files(client, token):
    headers, _ = client.request("OPTIONS", "/api/upload", headers={
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "authorization, x-custom",
    }, expect=(204,))
    names = {v.strip().lower() for line in headers.get_all("Access-Control-Allow-Headers", [])
             for v in line.split(",")}
    assert "authorization" in names and ("*" in names or "x-custom" in names)
    assert headers["Access-Control-Max-Age"] == "3600"
    for asset in ("/", "/js/app.js", "/js/qrcode.js", "/css/app.css"):
        h, content = client.request("GET", asset)
        assert "Access-Control-Allow-Origin" not in h and content and b"api.qrserver.com" not in content
        if asset == "/":
            assert b"fonts.googleapis.com" not in content and b'id="qrPreview"' in content
    assert client.api("GET", "serverInfo", token=token)["version"]
    for path in ("/api/serverInfo", "/api/files", "/storage/"):
        h, data = client.request("GET", path, expect=(401,))
        assert h.get("WWW-Authenticate", "").lower().startswith("bearer")
        assert json.loads(data)["code"] == 401
    client.request("GET", "/api/files", token=secrets.token_hex(32), expect=(401,))
    client.request("POST", "/api/upload", expect=(401,))
    for method in ("DELETE", "PUT"):
        client.request(method, "/api/files/sample.bin", expect=(401,))
    payload = bytes(range(256)) * 16
    client.upload("sample.bin", payload, token)
    client.upload("page.html", b"<!doctype html><title>sample</title>", token)
    assert client.api("GET", "files", token=token)["total"] == 2
    h, _ = client.request("GET", "/storage/page.html", token=token)
    assert h.get("Content-Disposition", "").lower().startswith("attachment")
    assert h.get("X-Content-Type-Options") == "nosniff" and h.get("Content-Security-Policy")
    client.request("GET", "/storage/page.html", expect=(401,))
    client.request("GET", "/api/download/sample.bin", expect=(401,))
    client.request("POST", "/api/download-ticket/sample.bin", expect=(401,))
    ticket = client.api("POST", "download-ticket/sample.bin", token=token)
    url = ticket["url"]
    parts = urlsplit(url)
    assert ticket["expires_in"] == 1800 and token not in url
    assert parts.path == "/api/download/sample.bin" and parse_qs(parts.query).get("ticket")
    assert client.request("HEAD", url)[1] == b""
    assert client.request("GET", url)[1] == payload
    h, data = client.request("GET", url, headers={"Range": "bytes=10-31"}, expect=(206,))
    assert h["Content-Range"] == f"bytes 10-31/{len(payload)}" and data == payload[10:32]
    denied = (401, 403, 404, 410)
    client.request("GET", "/api/download/page.html?" + parts.query, expect=denied)
    client.request("GET", "/storage/sample.bin?" + parts.query, expect=denied)
    client.request("DELETE", "/api/files/sample.bin?" + parts.query, expect=(401,))
    result = client.api("PUT", "files/sample.bin", body=b'{"new_name":"new.bin"}',
                        headers={"Content-Type": "application/json"}, token=token)
    assert result["new_name"] == "new.bin"
    assert client.request("GET", "/api/download/new.bin", token=token)[1] == payload
    client.upload("sample.bin", payload[::-1], token)
    client.request("GET", url, expect=denied)
    for name in ("sample.bin", "new.bin", "page.html"):
        client.api("DELETE", "files/" + name, token=token)
    name = "报告 + 100% #1.txt"
    client.upload(name, payload, token)
    url = client.api("POST", "download-ticket/" + quote(name), token=token)["url"]
    assert client.request("GET", url)[1] == payload
    client.api("DELETE", "files/" + quote(name), token=token)
    client.request("GET", url, expect=denied)
    assert client.api("GET", "files", token=token)["total"] == 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("binary", type=Path)
    parser.add_argument("--dual-stack", action="store_true", help="also test authenticated wildcard binding")
    parser.add_argument("--cert", type=Path)
    parser.add_argument("--key", type=Path)
    args = parser.parse_args()
    if not __debug__ or bool(args.cert) != bool(args.key):
        parser.error("Use Python without -O and supply either both or neither of --cert and --key")
    with tempfile.TemporaryDirectory(prefix="localfiles-smoke-") as work:
        exe = Path(work).resolve() / args.binary.name
        shutil.copy2(args.binary, exe)
        token = subprocess.check_output([str(exe), "--generate-token"], cwd=work, timeout=5).decode().strip()
        assert len(token) == 64 and len(bytes.fromhex(token)) == 32
        assert not (exe.parent / "config.json5").exists()
        with server(exe) as client:
            assert client.api("GET", "files")["total"] == 0
            client.upload("open.txt", b"no token", None)
            assert client.request("GET", "/api/download/open.txt")[1] == b"no token"
            client.api("DELETE", "files/open.txt")
        check_invalid(exe)
        print("PASS: legacy loopback and invalid configuration")
        with server(exe, token=token) as client:
            check_files(client, token)
            client.upload("restart.txt", b"before restart", token)
            old_url = client.api("POST", "download-ticket/restart.txt", token=token)["url"]
        replacement = secrets.token_hex(32)
        with server(exe, token=replacement) as client:
            client.request("GET", "/api/files", token=token, expect=(401,))
            client.request("GET", old_url, expect=(401,))
            client.api("DELETE", "files/restart.txt", token=replacement)
        print("PASS: auth, CORS, storage, upload, download, ticket scope, Range, rename and delete")
        try:
            free_port(V6)
        except OSError:
            if args.dual_stack:
                raise
            print("SKIP: IPv6 loopback unavailable")
        else:
            with server(exe, V6, token) as client:
                info = client.api("GET", "serverInfo", token=token)
                assert f"http://[::1]:{client.port}" in info["urls"]
            print("PASS: IPv6 loopback")
            if args.dual_stack:
                with server(exe, "*", token) as client:
                    for peer in (client, Client(V6, client.port)):
                        peer.request("GET", "/api/files", expect=(401,))
                        peer.api("GET", "files", token=token)
                print("PASS: IPv4 and IPv6 on the same port")
        if args.cert:
            with server(exe, token=token, tls=(args.cert.resolve(), args.key.resolve())) as client:
                info = client.api("GET", "serverInfo", token=token)
                assert f"https://127.0.0.1:{client.port}" in info["urls"]
                client.request("GET", "/api/files", expect=(401,))
                check_files(client, token)
            print("PASS: verified HTTPS and HTTPS URLs")


if __name__ == "__main__":
    main()
