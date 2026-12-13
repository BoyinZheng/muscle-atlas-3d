#!/usr/bin/env python3
"""极简本地静态预览服务（无需安装任何第三方包）。

用法:
    python preview.py        # 默认监听 8080 端口
    python preview.py 5500   # 指定端口
"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import sys
import webbrowser


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    server = ThreadingHTTPServer(("127.0.0.1", port), NoCacheHandler)
    url = f"http://127.0.0.1:{port}"
    print(f"3D 人体肌肉训练图谱已启动: {url}")
    print("按 Ctrl+C 停止服务")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
