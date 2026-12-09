"""Run the local regression suite at both deployment paths with installed Chromium."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from threading import Thread
from time import perf_counter


class Handler(SimpleHTTPRequestHandler):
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--timings', action='store_true', help='Print elapsed seconds per browser deployment path')
    parser.add_argument('--chrome', default=os.environ.get('CHROME_BINARY'))
    options = parser.parse_args()
    mac = Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    chrome = options.chrome or next(filter(None, map(shutil.which, (
        'chromium', 'chromium-browser', 'google-chrome',
    ))), None) or (str(mac) if mac.is_file() else None)
    if not chrome:
        parser.error('Installed Chromium is required. Set --chrome or CHROME_BINARY.')
    root = Path(__file__).resolve().parents[1]
    success = True
    with tempfile.TemporaryDirectory(prefix='comic-finder-path-') as nested:
        Path(nested, 'comic-finder').symlink_to(root, target_is_directory=True)
        for directory, path in ((root, '/tests/'), (nested, '/comic-finder/tests/')):
            handler = partial(Handler, directory=directory)
            with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
                server.missing_favicons = []
                thread = Thread(target=server.serve_forever, daemon=True)
                thread.start()
                try:
                    started = perf_counter()
                    passed = run(chrome, server, path)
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
