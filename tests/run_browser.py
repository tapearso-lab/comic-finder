"""Run the local regression suite at both deployment paths with installed Chromium."""
import argparse
from collections import Counter
from contextlib import contextmanager
from functools import partial
from http.client import HTTPConnection
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
from threading import Thread
from time import perf_counter
from urllib.parse import urlencode

from startup_probe import instrumented_response


# Keep the CI transport limited to fixed labels, numeric fields and known mounts.
# These are observed stderr signatures, not diagnoses.
SIGNATURES = {
    'sandbox': r'no usable sandbox|without --no-sandbox|sandbox helper binary',
    'namespace': r'failed to move to new namespace|failed to create a user namespace',
    'library': r'error while loading shared libraries|cannot open shared object file',
    'display': r'missing x server|cannot open display|failed to initialize the platform',
    'profile': r'processsingleton|user data directory is already in use',
    'resources': r'no space left|out of memory|resource temporarily unavailable',
    'crash': r'received signal|segmentation fault|:fatal:',
    'dbus': r'dbus/|org\.freedesktop\.DBus|failed to connect to the bus',
    'gpu': r'gpu_process|gpu_init|gl_surface|eglInitialize',
    'background': r'google_apis/|gcm/|registration_request',
    'network': r'net::ERR_|ssl_client_socket',
}
FAILURE_LINE = re.compile(
    r'^/(?:comic-finder/)?tests/ browser evidence: (?:exit|driverExit)=(?:-?\d+|timeout|os-error) '
    r'document=\d+ module=\d+ metadata=\d+ dom=(?:empty|other|pending|failed|passed) '
    r'stdout=\d+ stderr=\d+ signature=(?:none|unknown|' + '|'.join(SIGNATURES) + r')$', re.M)
CASE_LINE = re.compile(
    r'^/(?:comic-finder/)?tests/ failed case=[1-9][0-9]{0,5} suiteLine=(?:0|[1-9][0-9]{0,5})$', re.M)
LIFECYCLE_LINE = re.compile(
    r'^/(?:comic-finder/)?tests/ lifecycle: stage=(?:devtools-launch|cdp-attach|navigation|suite|deadline|driver) '
    r'chrome=(?:-?\d+|signal|running|unknown) ready=(?:loading|interactive|complete|unknown) '
    r'registered=\d+ passed=\d+ failed=\d+ width=\d+ controls=(?:disabled|enabled|unknown) '
    r'exceptions=\d+ networkFailures=\d+ errors=\d+ warnings=\d+ unclassified=\d+$', re.M)


STARTUP_SIGNATURES = {
    **SIGNATURES,
    'bind': r'address already in use|bind\(\) failed|failed to bind|cannot assign requested address',
    'portFile': r'DevToolsActivePort',
}
STARTUP_FIELDS = ('spawnMs', 'listeningMs', 'portMs', 'discoveryEndMs', 'polls', 'missing',
                  'denied', 'empty', 'other', 'attachedMs', 'navigateMs', 'navigateReplyMs',
                  'cleanupMs', 'exitMs', 'processError')
STARTUP_LINE = re.compile(
    r'^/(?:comic-finder/)?tests/ startup: discovery=(?:within|late|absent)'
    + ''.join(fr' {field}=(?:[0-9]{{1,8}}|-)' for field in STARTUP_FIELDS)
    + r' before=(?:-?[0-9]+|running|signal|unknown) final=(?:-?[0-9]+|signal|unknown)'
    + ''.join(fr' {key}=[01]' for key in STARTUP_SIGNATURES) + r'$', re.M)


def startup_evidence(path, data, stderr):
    """Only fixed labels, relative milliseconds, counters and process states leave the runner."""
    stats = data.get('startup') or {}
    port = stats.get('portMs')
    state = 'absent' if port is None else 'within' if type(port) is int and 0 <= port < 9000 else 'late'
    line = f'{path} startup: discovery={state}'
    for key in STARTUP_FIELDS:
        value = stats.get(key)
        line += f" {key}={value if type(value) is int else '-'}"
    line += f" before={data.get('chromeExit', 'unknown')} final={stats.get('finalExit', 'unknown')}"
    startup_stderr = '\n'.join(stderr.splitlines()[:stats.get('stderrLines', 0)])
    for key, pattern in STARTUP_SIGNATURES.items():
        line += f' {key}={int(bool(re.search(pattern, startup_stderr, re.I)))}'
    if not STARTUP_LINE.fullmatch(line):
        return False
    print(line, flush=True)
    return state == 'within'


def completion_result(server, completed, observe=False, *, data=None, restricted=False):
    """Require a terminal, unfiltered suite result. Never treat a browser exit as a pass."""
    if data is None:
        try:
            data = json.loads(completed.stdout)
        except ValueError:
            data = {}
    progress = data.get('progress') or {}
    summary = data.get('summary') or ''
    totals = re.fullmatch(r'([1-9]\d*) passed, 0 failed, 0 skipped\. [1-9]\d* exact model comparisons, [1-9]\d* distinct inputs\.', summary)
    path = server.test_path
    on_time = True
    if observe or restricted:
        within = startup_evidence(path, data, completed.stderr)
        on_time = not observe or within
    if (on_time and not completed.returncode and data.get('stage') == 'suite' and data.get('status') == 'passed'
            and not data.get('diagnostic') and not data.get('failures') and totals
            and progress.get('registered') == progress.get('passed') == int(totals[1])
            and progress.get('failed') == progress.get('skipped') == 0):
        print(f'{path} {summary}', flush=True)
        return True

    status = data.get('status')
    dom = status if status in ('passed', 'failed') else 'pending' if summary else 'empty'
    failed_totals = dom == 'failed' and re.fullmatch(
        r'[0-9]{1,6} passed, [1-9][0-9]{0,5} failed, 0 skipped\. '
        r'[0-9]{1,8} exact model comparisons, [0-9]{1,8} distinct inputs\.', summary)
    if (observe or restricted) and not (totals or failed_totals):
        summary = 'Running…' if summary == 'Running…' else ''
    print(f'{path} {summary or "No test summary"}', flush=True)
    print(browser_evidence(server, completed.returncode, completed.stdout, completed.stderr, dom), flush=True)
    # #094-C3a. Resolve these numbers against the same revision's --list-browser-tests.
    cases = progress.get('failureCases')
    registered = progress.get('registered')
    if dom == 'failed' and isinstance(cases, list) and type(registered) is int:
        for item in cases[:10]:
            if (isinstance(item, list) and len(item) == 2 and all(type(n) is int for n in item)
                    and 1 <= item[0] <= min(registered, 999999) and 0 <= item[1] <= 999999):
                print(f'{path} failed case={item[0]} suiteLine={item[1]}', flush=True)
    events = Counter(event['event'] for event in data.get('events', []))
    controls = {True: 'disabled', False: 'enabled'}.get(progress.get('controls'), 'unknown')
    stderr = completed.stderr.splitlines()
    unknown = sum(not any(re.search(pattern, line, re.I) for pattern in SIGNATURES.values()) for line in stderr)
    print(f"{path} lifecycle: stage={data.get('stage', 'driver')} chrome={data.get('chromeExit', 'unknown')} "
          f"ready={data.get('ready', 'unknown')} registered={progress.get('registered', 0)} "
          f"passed={progress.get('passed', 0)} failed={progress.get('failed', 0)} "
          f"width={progress.get('width', 0)} controls={controls} "
          f"exceptions={events['exception']} networkFailures={events['loadingFailed']} "
          f"errors={sum(':ERROR:' in line for line in stderr)} warnings={sum(':WARNING:' in line for line in stderr)} "
          f"unclassified={unknown}", flush=True)
    if not observe and not restricted:
        print(completed.stdout, completed.stderr)
    return False


def browser_evidence(server, code, stdout, stderr, cdp_dom=None):
    out = stdout.encode() if isinstance(stdout, str) else stdout or b''
    err = stderr.encode() if isinstance(stderr, str) else stderr or b''
    message = err.decode(errors='replace')
    signature = next((key for key, pattern in SIGNATURES.items() if re.search(pattern, message, re.I)),
                     'unknown' if err else 'none')
    status = re.search(rb'data-test-status="(passed|failed)"', out)
    dom = 'other' if out else 'empty'
    if status:
        dom = status[1].decode()
    elif b'id="summary"' in out:
        dom = 'pending'
    exit_label = 'driverExit' if cdp_dom else 'exit'
    return (f'{server.test_path} browser evidence: {exit_label}={code} document={server.document_status} '
            f'module={server.module_status} metadata={sum(server.metadata_responses.values())} '
            f'dom={cdp_dom or dom} stdout={len(out)} stderr={len(err)} signature={signature}')


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        if self.server.instrument_startup:
            replacement = instrumented_response(self, self.path.split('?', 1)[0])
            if replacement is not None:
                return replacement
        return super().send_head()

    def end_headers(self):
        if self.server.cold_cache:
            self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_response(self, code, message=None):
        path = self.path.split('?', 1)[0]
        if self.server.started is not None:
            if path == self.server.test_path and self.server.first_document is None:
                self.server.document_status = int(code)
                self.server.first_document = perf_counter() - self.server.started
            if path == self.server.test_path + 'suite.mjs':
                self.server.module_status = int(code)
            if path.endswith('/data/dealers.runtime.json'):
                self.server.metadata_responses[code] += 1
                if self.server.first_metadata is None:
                    self.server.first_metadata = perf_counter() - self.server.started
        super().send_response(code, message)

    def log_message(self, *args):
        if (len(args) > 1 and str(args[1]) == '404' and
                re.search(r'(?i)/favicon(?:\.|[? ])', str(args[0]))):
            self.server.missing_favicons.append(str(args[0]))


ATTEMPT_LINE = re.compile(
    r'^/(?:comic-finder/)?tests/ infrastructure: attempt=[12] '
    r'result=(?:port-timeout-retrying|recovered|exhausted|started|failed)$', re.M)


def port_timeout(server, completed, data):
    stats = data.get('startup') or {}
    if not (completed.returncode == 1 and data.get('stage') == 'devtools-launch'
            and data.get('diagnostic') == 'Chrome did not expose CDP'
            and data.get('chromeExit') == 'running' and stats.get('finalExit') == 0
            and not any(key in data for key in ('progress', 'status', 'summary', 'failures'))
            and not server.document_status and not server.module_status and not server.metadata_responses
            and not any(key in stats for key in ('portMs', 'attachedMs', 'navigateMs'))):
        return False
    counters = ('discoveryEndMs', 'polls', 'missing', 'empty', 'denied', 'other', 'processError')
    if not all(type(stats.get(k)) is int and stats[k] >= 0 for k in counters):
        return False
    return (stats['discoveryEndMs'] >= 9000 and stats['polls'] > 0
            and stats['polls'] == stats['missing'] + stats['empty']
            and not (stats['denied'] or stats['other'] or stats['processError'])
            and not any(re.search(STARTUP_SIGNATURES[k], completed.stderr, re.I) for k in
                        ('sandbox', 'namespace', 'library', 'display', 'profile', 'resources', 'crash', 'bind')))


def run_cdp(chrome, server, url, options):
    path = server.test_path
    observe = options.devtools_startup
    for attempt in (1, 2):
        with tempfile.TemporaryDirectory(prefix='comic-finder-chrome-') as profile:
            completed = subprocess.run([
                options.node, str(Path(__file__).with_name('browser-cdp.mjs')),
                chrome, profile, url, options.cdp_clock,
                *(['--devtools-startup'] if observe else []),
            ], capture_output=True, text=True, timeout=36 if observe else 30)
        if not options.completion:
            print(f'{path} CDP {completed.stdout.strip()}', flush=True)
            if completed.stderr and completed.returncode:
                print(completed.stderr, flush=True)
            return completed.returncode == 0
        if observe:
            return completion_result(server, completed, observe)
        try:
            data = json.loads(completed.stdout)
        except ValueError:
            data = {}
        passed = completion_result(server, completed, data=data, restricted=True)
        retryable = not passed and port_timeout(server, completed, data)
        if retryable:
            result = 'port-timeout-retrying' if attempt == 1 else 'exhausted'
        elif passed:
            result = 'started' if attempt == 1 else 'recovered'
        else:
            result = 'failed'
        print(f'{path} infrastructure: attempt={attempt} result={result}', flush=True)
        if not retryable or attempt == 2:
            return passed
        time.sleep(options.startup_retry_delay)


def run(chrome, server, path, options):
    query = {}
    if options.completion:
        query['completion'] = '1'
    if options.development:
        query["development"] = options.development
    if options.instrument_startup:
        query['startupProbe'] = '1'
    if options.only_wtc:
        query['only'] = 'wtc'
    if options.warm_wtc:
        query['warm'] = '1'
    url = f'http://127.0.0.1:{server.server_port}{path}'
    if query:
        url += '?' + urlencode(query, doseq=True)
    if options.cdp_clock:
        return run_cdp(chrome, server, url, options)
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
    missing_selection = options.development and (not summary or not summary[1].startswith('Development: '))
    trace = re.search(r'<pre id="startup-trace">([^<]*)', completed.stdout)
    if options.instrument_startup and trace:
        print(f'{path} WTC startup trace {trace[1]}', flush=True)
    if missing_selection or completed.returncode or 'data-test-status="passed"' not in completed.stdout or not summary:
        print(browser_evidence(server, completed.returncode, completed.stdout, completed.stderr), flush=True)
        if missing_selection:
            print('Missing development result')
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


def find_chrome(override):
    mac = Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    return override or next(filter(None, map(shutil.which, (
        'chromium', 'chromium-browser', 'google-chrome',
    ))), None) or (str(mac) if mac.is_file() else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--development', action='append', help='Development browser group (repeatable)')
    parser.add_argument('--mount', choices=('root', 'nested'), help='Development only, default both')
    parser.add_argument('--timings', action='store_true', help='Print elapsed seconds per browser deployment path')
    parser.add_argument('--diagnostics', action='store_true', help='Report readiness and aggregate local request timing')
    parser.add_argument('--pressure-workers', type=int, default=0, help='Run bounded CPU workers during this diagnostic pass')
    parser.add_argument('--instrument-startup', action='store_true', help='Serve instrumented local application copies')
    parser.add_argument('--only-wtc', action='store_true', help='Execute only the WTC Open/Copy case')
    parser.add_argument('--cold-cache', action='store_true', help='Disable HTTP storage for this diagnostic run')
    parser.add_argument('--warm-wtc', action='store_true', help='Preload the app before the isolated WTC case')
    parser.add_argument('--cdp-clock', choices=('real', 'virtual'), help='Run the full suite via CDP under the selected clock')
    parser.add_argument('--startup-retry-delay', type=int, choices=range(6), default=2,
                        help='Seconds before a completion startup retry (default 2)')
    parser.add_argument('--completion', action='store_true', help='Hosted functional pair using real-clock CDP completion')
    parser.add_argument('--devtools-startup', action='store_true', help='Observe discovery to 15 s, still fail at 9 s')
    parser.add_argument('--node', default=os.environ.get('BROWSER_NODE') or shutil.which('node'))
    parser.add_argument('--chrome', default=os.environ.get('CHROME_BINARY'))
    options = parser.parse_args()
    if options.devtools_startup and not options.completion:
        parser.error('Startup observation requires --completion.')
    if options.completion:
        if options.cdp_clock or options.instrument_startup or options.pressure_workers or options.cold_cache:
            parser.error('Hosted completion is separate from reliability diagnostics.')
        options.cdp_clock = 'real'
    if not 0 <= options.pressure_workers <= (os.cpu_count() or 1):
        parser.error('Pressure worker count must be between zero and the logical CPU count.')
    if options.warm_wtc and (not options.only_wtc or options.cold_cache):
        parser.error('Warm WTC requires an isolated case with caching enabled.')
    if options.cdp_clock and (not options.node or options.only_wtc):
        parser.error('CDP clock comparisons require Node and the full suite.')
    if options.development and (options.only_wtc or options.cdp_clock or options.pressure_workers
                                or options.instrument_startup or options.cold_cache):
        parser.error('Development selection cannot be combined with reliability diagnostics.')
    if options.mount and not options.development:
        parser.error('A single mount is only for development selections.')
    chrome = find_chrome(options.chrome)
    if not chrome:
        parser.error('Installed Chromium is required. Set --chrome or CHROME_BINARY.')
    root = Path(__file__).resolve().parents[1]
    success = True
    if options.pressure_workers:
        print(f'Controlled CPU pressure: {options.pressure_workers} workers', flush=True)
    with cpu_pressure(options.pressure_workers), tempfile.TemporaryDirectory(prefix='comic-finder-path-') as nested:
        Path(nested, 'comic-finder').symlink_to(root, target_is_directory=True)
        for directory, path in ((root, '/tests/'), (nested, '/comic-finder/tests/')):
            if options.mount and options.mount != ('root' if directory == root else 'nested'):
                continue
            handler = partial(Handler, directory=directory)
            with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
                server.missing_favicons = []
                server.test_path = path
                server.instrument_startup = options.instrument_startup
                server.cold_cache = options.cold_cache
                server.started = server.first_document = server.first_metadata = None
                server.document_status = server.module_status = 0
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
                        passed = run(chrome, server, path, options)
                    except subprocess.TimeoutExpired as error:
                        print(f'{path} Chrome process exceeded the existing {error.timeout} s limit', flush=True)
                        if options.completion:
                            print(browser_evidence(server, 'timeout', error.stdout, error.stderr, 'empty'), flush=True)
                        elif not options.cdp_clock:
                            print(browser_evidence(server, 'timeout', error.stdout, error.stderr), flush=True)
                        passed = False
                    except OSError as error:
                        if options.cdp_clock:
                            raise
                        print(browser_evidence(server, 'os-error', '', str(error)), flush=True)
                        print(error, flush=True)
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
