"""Archive the existing bounded release round locally, or summarize a saved round offline."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PAIRS = ('standard', 'real-0', 'virtual-0', 'virtual-6', 'real-6')
MOUNTS = ('/tests/', '/comic-finder/tests/')
TOTALS = re.compile(r'([1-9]\d*) passed, 0 failed, 0 skipped\. ([1-9]\d*) exact model comparisons, ([1-9]\d*) distinct inputs\.')


def command(pair, node, chrome):
    cmd = [sys.executable, 'tests/run_browser.py']
    if chrome:
        cmd += ['--chrome', chrome]
    if pair != 'standard':
        clock, workers = pair.split('-')
        cmd += ['--cdp-clock', clock, '--node', node, '--instrument-startup', '--diagnostics', '--timings']
        if workers != '0':
            cmd += ['--pressure-workers', workers]
    return cmd


def summarize(pair, raw, baseline=None):
    lines = raw.decode().splitlines()
    instrumented = pair != 'standard'
    if instrumented and ('Controlled CPU pressure: 6 workers' in lines) != pair.endswith('-6'):
        raise ValueError('unexpected pressure setting')
    times = []
    alerts = 0
    for mount in MOUNTS:
        prefix = mount + (' CDP ' if instrumented else ' ')
        entries = [line[len(prefix):] for line in lines if line.startswith(prefix)]
        if len(entries) != 1:
            raise ValueError(f'{mount} missing or duplicate result')
        summary = entries[0]
        if instrumented:
            data = json.loads(summary)
            if data.get('status') != 'passed' or data.get('failures') or data.get('diagnostic'):
                raise ValueError(f"{mount} {data.get('failures') or data.get('diagnostic') or 'incomplete CDP result'}")
            if data.get('clockMode') != pair.split('-')[0] or not data.get('events'):
                raise ValueError(f'{mount} missing events or wrong clock')
            frames = [json.loads(line) for line in data['trace'].splitlines()]
            if not any(frame.get('label') == 'WTC' and frame.get('controlsDisabled') is False
                       and any(mark[0] == 'form-active' for mark in frame['stages']) for frame in frames):
                raise ValueError(f'{mount} missing WTC activation evidence')
            alerts += sum(e['event'] in ('exception', 'loadingFailed') for e in data['events'])
            prefix = mount + ' elapsed '
            timing = next((line[len(prefix):] for line in lines if line.startswith(prefix)), '')
            if not re.fullmatch(r'\d+\.\d+ s', timing):
                raise ValueError(f'{mount} missing elapsed time')
            times.append(timing)
            summary = data['summary']
        result = TOTALS.fullmatch(summary)
        if not result or baseline and result.groups() != baseline:
            raise ValueError(f'{mount} unexpected totals: {summary}')
        baseline = result.groups()
    passed, comparisons, inputs = baseline
    detail = f" | {' / '.join(times)} | {alerts} exception/network events" if instrumented else ''
    return baseline, f'{pair} root + nested: {passed} passed each, {comparisons} comparisons/{inputs} inputs{detail}'


def round_report(folder, run=None):
    baseline = None
    for pair in PAIRS:
        log = folder / (pair + '.log')
        status = folder / (pair + '.exit')
        try:
            if run:
                with log.open('xb') as output:
                    code = run(pair, output)
                status.write_text(f'{code}\n')
            code = int(status.read_text().strip())
            raw = log.read_bytes()
            if code:
                print(f'{pair} failed ({code}). Complete output in {log}', file=sys.stderr, flush=True)
                sys.stderr.buffer.write(raw)
                return code if code > 0 else 128 - code
            baseline, line = summarize(pair, raw, baseline)
            print(line, flush=True)
        except (OSError, ValueError, KeyError, TypeError, AttributeError, IndexError) as error:
            print(f'Cannot verify {pair} in {log}: {error}', file=sys.stderr)
            return 1
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--replay', type=Path, help='Existing directory of pair logs and exit codes')
    mode.add_argument('--run', action='store_true', help='Release review only, launches all scheduled pairs')
    parser.add_argument('--node', default='node')
    parser.add_argument('--chrome')
    args = parser.parse_args()
    if args.replay:
        return round_report(args.replay)
    if os.environ.get('CI'):
        parser.error('Reliability measurements require a comparable local host.')
    (ROOT / 'build').mkdir(exist_ok=True)
    folder = Path(tempfile.mkdtemp(dir=ROOT / 'build', prefix='reliability-'))
    print(f'Evidence: {folder.relative_to(ROOT)}', flush=True)
    with (folder / 'revision').open('w') as record:
        subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, stdout=record, check=True)
        subprocess.run(['git', 'status', '--porcelain'], cwd=ROOT, stdout=record, check=True)

    def launch(pair, output):
        return subprocess.run(command(pair, args.node, args.chrome), cwd=ROOT,
                              stdout=output, stderr=subprocess.STDOUT).returncode

    return round_report(folder, launch)


if __name__ == '__main__':
    sys.exit(main())
