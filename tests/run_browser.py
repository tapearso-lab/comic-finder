"""Run the local regression suite at both deployment paths with installed Chromium."""
import argparse
from collections import Counter
from contextlib import contextmanager
from functools import partial
from http.client import HTTPConnection
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from threading import Thread
from time import perf_counter


class Handler(SimpleHTTPRequestHandler):
    def send_response(self, code, message=None):
        path = self.path.split('?', 1)[0]
        if self.server.started is not None:
            if path == self.server.test_path and self.server.first_document is None:
                self.server.first_document = perf_counter() - self.server.started
            if path.endswith('/data/dealers.runtime.json'):
                self.server.metadata_responses[code] += 1
                if self.server.first_metadata is None:
                    self.server.first_metadata = perf_counter() - self.server.started
        super().send_response(code, message)

    def log_message(self, *args):
        if (len(args) > 1 and str(args[1]) == '404' and
                re.search(r'(?i)/favicon(?:\.|[? ])', str(args[0]))):
            self.server.missing_favicons.append(str(args[0]))


def run(chrome, server, path):
    url = f'http://127.0.0.1:{server.server_port}{path}'
    with tempfile.TemporaryDirectory(prefix='comic-finder-chrome-') as profile:
        completed = subprocess.run([
            chrome, '--headless', '--disable-gpu', '--no-first-run',
            '--no-default-browser-check', '--disable-background-networking',
            '--disable-component-update', '--disable-sync', '--no-proxy-server',
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
            f'--user-data-dir={profile}', '--virtual-time-budget=10000',
            '--timeout=16000', '--dump-dom', url,
        ], capture_output=True, text=True, timeout=30)
    summary = re.search(r'<p id="summary"[^>]*>([^<]+)', completed.stdout)
    print(f'{path} {summary[1] if summary else "No test summary"}', flush=True)
    if completed.returncode or 'data-test-status="passed"' not in completed.stdout or not summary:
        print(completed.stdout, completed.stderr)
        return False
    return True


@contextmanager
def cpu_pressure(workers):
    processes = []
    try:
        for _ in range(workers):
            processes.append(subprocess.Popen(
                [sys.executable, '-c', 'while True: pass'],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            ))
        yield
    finally:
        for process in processes:
            process.terminate()
        for process in processes:
            process.wait(timeout=5)


def probe_readiness(server, path):
    started = perf_counter()
    connection = HTTPConnection('127.0.0.1', server.server_port, timeout=5)
    try:
        connection.request('GET', path)
        response = connection.getresponse()
        response.read()
        return response.status, perf_counter() - started
    finally:
        connection.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--timings', action='store_true', help='Print elapsed seconds per browser deployment path')
    parser.add_argument('--diagnostics', action='store_true', help='Report readiness and aggregate local request timing')
    parser.add_argument('--pressure-workers', type=int, default=0, help='Run bounded CPU workers during this diagnostic pass')
    parser.add_argument('--chrome', default=os.environ.get('CHROME_BINARY'))
    options = parser.parse_args()
    if not 0 <= options.pressure_workers <= (os.cpu_count() or 1):
        parser.error('Pressure worker count must be between zero and the logical CPU count.')
    mac = Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    chrome = options.chrome or next(filter(None, map(shutil.which, (
        'chromium', 'chromium-browser', 'google-chrome',
    ))), None) or (str(mac) if mac.is_file() else None)
    if not chrome:
        parser.error('Installed Chromium is required. Set --chrome or CHROME_BINARY.')
    root = Path(__file__).resolve().parents[1]
    success = True
    if options.pressure_workers:
        print(f'Controlled CPU pressure: {options.pressure_workers} workers', flush=True)
    with cpu_pressure(options.pressure_workers), tempfile.TemporaryDirectory(prefix='comic-finder-path-') as nested:
        Path(nested, 'comic-finder').symlink_to(root, target_is_directory=True)
        for directory, path in ((root, '/tests/'), (nested, '/comic-finder/tests/')):
            handler = partial(Handler, directory=directory)
            with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
                server.missing_favicons = []
                server.test_path = path
                server.started = server.first_document = server.first_metadata = None
                server.metadata_responses = Counter()
                thread = Thread(target=server.serve_forever, daemon=True)
                thread.start()
                try:
                    if options.diagnostics:
                        status, elapsed = probe_readiness(server, path)
                        print(f'{path} readiness HTTP {status} in {elapsed:.3f} s', flush=True)
                        if status != 200:
                            success = False
                            continue
                    started = perf_counter()
                    server.started = started
                    try:
                        passed = run(chrome, server, path)
                    except subprocess.TimeoutExpired:
                        print(f'{path} Chrome process exceeded the existing 30 s limit', flush=True)
                        passed = False
                    if options.diagnostics:
                        def seconds(value):
                            return f'{value:.3f} s' if value is not None else 'unobserved'
                        print(f'{path} first browser document {seconds(server.first_document)}, '
                              f'first metadata response {seconds(server.first_metadata)}, '
                              f'metadata HTTP counts {dict(sorted(server.metadata_responses.items()))}', flush=True)
                    if options.timings:
                        print(f'{path} elapsed {perf_counter() - started:.3f} s', flush=True)
                    for request in server.missing_favicons:
                        print(f'{path} unexpected favicon HTTP 404: {request}', flush=True)
                    success = passed and not server.missing_favicons and success
                finally:
                    server.shutdown()
                    thread.join()
    return 0 if success else 1


if __name__ == '__main__':
    raise SystemExit(main())
