import functools
import http.server
import socketserver
import sys
import threading
from pathlib import Path

import webview


def get_www_dir() -> Path:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS) / "www"
    return Path(__file__).resolve().parent / "www"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".png": "image/png",
        ".webp": "image/webp",
        ".ico": "image/x-icon",
    }

    def log_message(self, format, *args):
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def start_local_server(www_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(www_dir))
    server = ThreadedHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def main():
    www_dir = get_www_dir()
    server, port = start_local_server(www_dir)
    url = f"http://127.0.0.1:{port}/index.html"
    try:
        webview.create_window(
            title="YG-1 공구 최적화 솔루션",
            url=url,
            width=1280,
            height=860,
            min_size=(420, 640),
            text_select=True,
        )
        webview.start()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
