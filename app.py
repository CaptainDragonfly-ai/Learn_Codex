from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse
import json


HOST = "127.0.0.1"
PORT = 8000


def get_tip(minutes):
    if minutes < 20:
        return "短练习也有效：先完成一个小目标。"
    if minutes <= 60:
        return f"适合新手的一节课：{minutes} 分钟。"
    return "时间比较长，建议中途休息 5 分钟。"


class LearningHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
    }

    def do_GET(self):
        parsed_url = urlparse(self.path)

        if parsed_url.path == "/api/tip":
            self.handle_tip_api(parsed_url.query)
            return

        if parsed_url.path == "/":
            self.path = "/index.html"

        super().do_GET()

    def handle_tip_api(self, query):
        params = parse_qs(query)
        raw_minutes = params.get("minutes", ["0"])[0]

        try:
            minutes = int(raw_minutes)
        except ValueError:
            minutes = 0

        body = json.dumps(
            {
                "minutes": minutes,
                "tip": get_tip(minutes),
            },
            ensure_ascii=False,
        ).encode("utf-8")

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), LearningHandler)
    print(f"学习打卡网页已启动：http://{HOST}:{PORT}")
    print("按 Ctrl+C 可以停止服务器。")
    server.serve_forever()
