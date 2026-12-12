"""Serve the synthetic benchmark on a user-selected local HTTPS interface."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import ssl
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
MODULES = (
    'page', 'benchmark', 'crypto', 'batch-prototype', 'batch-benchmark',
    'fragmentation-page', 'fragmentation-worker', 'fragmentation-workload',
    'fragmentation-db', 'fragmentation-profile', 'fragmentation-x25519', 'hpke', 'hpke-export',
)
ASSETS = {
    '/tools/logging/': (HERE / 'index.html', 'text/html; charset=utf-8'),
    '/tests/activity-crypto-fixtures.mjs': (
        HERE.parent.parent / 'tests' / 'activity-crypto-fixtures.mjs', 'text/javascript; charset=utf-8'),
    **{f'/tools/logging/{name}.mjs': (HERE / f'{name}.mjs', 'text/javascript; charset=utf-8')
       for name in MODULES},
}


class BenchmarkHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        asset = ASSETS.get(urlsplit(self.path).path)
        if not asset:
            self.send_error(404)
            return
        path, content_type = asset
        try:
            body = path.read_bytes()
        except OSError:
            self.send_error(500)
            return
        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bind', default='127.0.0.1',
                        help='Explicit local interface address (loopback by default)')
    parser.add_argument('--port', default=8443, type=int)
    parser.add_argument('--certificate', required=True, help='PEM chain already trusted by the test device')
    parser.add_argument('--key', required=True, help='PEM private key stored outside this checkout')
    args = parser.parse_args()
    checkout = HERE.parent.parent
    certificate = Path(args.certificate).expanduser().resolve()
    private_key = Path(args.key).expanduser().resolve()
    if any(path.is_relative_to(checkout) for path in (certificate, private_key)):
        parser.error('Keep the certificate and private key outside the checkout.')
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(certificate, private_key)
    with ThreadingHTTPServer((args.bind, args.port), BenchmarkHandler) as server:
        server.socket = context.wrap_socket(server.socket, server_side=True)
        print(f'Serving the synthetic benchmark on port {server.server_port}.', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
