"""Plan or run local development feedback and full regression. Release qualification requires explicit opt-in."""
import argparse
import hashlib
import json
import os
import re
from pathlib import Path
import subprocess
import sys
from time import perf_counter

from run_browser import ATTEMPT_LINE, FAILURE_LINE, LIFECYCLE_LINE, STARTUP_LINE, find_chrome

ROOT = Path(__file__).resolve().parents[1]
DEALERS = {'reeces', 'dale-roberts', 'high-grade-comics', 'qualitycomix', 'superworld',
           'mycomicshop', 'comicconnect', 'comiclink', 'worldwide-comics',
           'heritage-auctions', 'hipcomic', 'wtc-comics'}
ADAPTERS = {f'js/{name}.mjs' for name in DEALERS}
GATEWAY = {'gateway-core': 'tests/gateway.test.mjs', 'authorization': 'tests/authorization.test.mjs',
           'grants': 'tests/grants.test.mjs'}
COMPONENTS = set(GATEWAY) | {'gateway-integration', 'selection', 'automation', 'repository', 'metadata'}
DOC_PATHS = {'README.md', 'CHANGELOG.md', 'AGENTS.md', 'tests/AGENTS.md', 'gateway/AGENTS.md', 'data/AGENTS.md',
                'js/AGENTS.md', 'js/activity/AGENTS.md'}
TARGETS = COMPONENTS | DEALERS | {'docs', 'ui', 'activity', 'security', 'smoke-ui', 'startup'}
SECURITY = ('crypto', 'batches', 'fragmentation', 'hpke')


def comparison_base(base):
    return subprocess.check_output(['git', 'merge-base', '--', base, 'HEAD'],
                                   cwd=ROOT, text=True).strip()


def changed(ancestor):
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT)

    # Treat a rename as deletion plus addition. Include staged-only paths even
    # if a working tree edit reversed the staged change.
    paths = set()
    for command in [('diff', '--no-renames', '--name-only', '-z', ancestor, '--'),
                    ('diff', '--cached', '--no-renames', '--name-only', '-z', ancestor, '--'),
                    ('ls-files', '--others', '--exclude-standard', '-z')]:
        paths.update(os.fsdecode(path) for path in git(*command).split(b'\0') if path)
    return paths


def scope(paths):
    targets = set()
    for path in paths:
        if path in ADAPTERS:
            targets.add(Path(path).stem)
        elif path == 'js/view.mjs':
            targets.add('ui')
        elif path == 'styles.css':
            targets.update(('ui', 'activity'))
        elif path in {'js/activity/panels.mjs', 'js/activity/workspace.mjs',
                      'js/activity/query.mjs', 'js/activity/export.mjs'}:
            targets.add('activity')
        elif path.startswith('docs/research/') or path == 'docs/TESTING.md':
            # These include inputs read by the suite, even in Markdown.
            return {'full'}
        elif path in DOC_PATHS or (path.startswith('docs/') and path.endswith('.md')):
            targets.add('docs')
        else:
            return {'full'}
    return targets or {'full'}


def resolve_targets(tier, targets):
    if not targets or not targets <= TARGETS or (tier == 'ci' and targets != {'docs'}):
        return {'full'}
    # Automated runs always include repository preservation and privacy.
    return targets | {'docs'} if tier == 'auto' else targets


def jobs(targets, node, chrome, base="HEAD", reliability=False, ci=False):
    python = sys.executable
    full = 'full' in targets
    legacy = targets - COMPONENTS  # Existing tiers and targets always include CLI + trace.
    if legacy:
        yield 'CLI + trace', [python, 'tests/run_cli.py', '--node', node]
    repository = full or bool(targets & {'docs', 'repository'})
    if repository or 'metadata' in targets:
        yield 'repository', [python, 'tests/validate_repository.py', base]
    if repository:
        yield 'whitespace', ['git', 'diff', '--check', base, '--']
    if full or 'selection' in targets:
        yield 'selection', [python, 'tests/test_selection.py', '--node', node]
    if full or 'automation' in targets:
        yield 'automation', [python, 'tests/test_automation.py']
    files = [path for key, path in GATEWAY.items() if full or 'gateway-integration' in targets or key in targets]
    if files:
        yield 'gateway', [node, '--test', *files]
    if full or 'metadata' in targets:
        yield 'freshness', [node, 'tools/generate-runtime-directory.mjs', '--check']
    if 'metadata' in targets or legacy - {'docs', 'security', 'smoke'}:
        yield 'asset versions', [node, 'tools/version-assets.mjs', '--check']
    groups = {'original' if d in {'reeces', 'dale-roberts'} else d for d in DEALERS & targets}
    if 'reeces' in targets:
        groups.add('verification')
    if 'startup' in targets:
        groups.add('startup')
    if 'ui' in targets:
        groups = {'ui'}
    elif 'smoke-ui' in targets and not groups - {'startup'}:
        groups = {'smoke'}
    if reliability:
        yield 'reliability', [python, 'tests/run_reliability.py', '--run', '--node', node,
                              *(['--chrome', chrome] if chrome else [])]
    elif full or groups:
        cmd = [python, 'tests/run_browser.py']
        if chrome:
            cmd.extend(['--chrome', chrome])
        if ci and full:
            cmd.extend(['--completion', '--node', node])
        if not full:
            for group in sorted(groups):
                cmd.extend(['--development', group])
            if groups == {'smoke'}:
                cmd.extend(['--mount', 'root'])
        yield 'browser', cmd
    if full or targets & {'security', 'activity'}:
        for name in SECURITY:
            yield name, [node, f'tests/activity-{name}.mjs']
    if full or 'activity' in targets:
        for name in ('storage', 'capture', 'workspace'):
            flags = [] if name == 'storage' else ['--' + name]
            yield name, [node, 'tests/run-activity-storage.mjs', chrome, *flags]


def concise(name, raw):
    text = raw.decode(errors='replace').strip()
    if name == 'gateway':
        totals = re.findall(r'^(?:#|ℹ) (tests|pass|fail|cancelled|skipped|todo) ([0-9]+)$', text, re.M)
        return ', '.join(f'{count} {label}' for label, count in totals) or 'passed'
    if name in ('storage', 'capture', 'workspace'):
        counts = re.findall(r'^\{(?:"stage":"[a-z]+",)?"passed":([0-9]+)\b', text, re.M)
        if counts:
            return f'{sum(map(int, counts))} checks passed'
    if name == 'selection':
        inventory = re.search(r'^\d+ registered, 0 suite bodies executed\.$', text, re.M)
        if inventory:
            return inventory.group()
    if name == 'reliability':
        return text
    if name == 'CLI + trace':
        return ' '.join(text.splitlines()).replace(' exact model comparisons', ' comparisons').replace(
            ' distinct inputs', ' inputs')
    if name == 'browser':
        return ' '.join(re.sub(
            r'^(\S+) (?:Development: (\d+) filtered\. )?(\d+) passed, 0 failed, 0 skipped\. (\d+) exact model comparisons, (\d+) distinct inputs\.$',
            lambda m: f'{m[1]} {m[3]} passed, {m[2] or 0} filtered, {m[4]} comparisons/{m[5]} inputs',
            line) for line in text.splitlines())
    return 'passed'


def failure_report(path, name, result):
    # Never publish raw subprocess text, tracebacks, form values or browser DOM.
    text = result.stdout.decode(errors='replace')
    locations = re.findall(r'((?:tests|tools|js)/[a-zA-Z0-9_/-]+\.(?:py|mjs))(?::|", line )(\d+)', text)
    report = {
        'revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        'job': name, 'exit': result.returncode,
        'outputBytes': len(result.stdout), 'sha256': hashlib.sha256(result.stdout).hexdigest(),
        'mounts': re.findall(r'^(/(?:comic-finder/)?tests/) (\d+ passed, \d+ failed, \d+ skipped|Chrome process exceeded|No test summary|Running…)', text, re.M),
        'locations': [f'{file}:{line}' for file, line in locations[:10] if (ROOT / file).is_file()],
        'reproduce': 'python3 tests/run_regression.py full --verbose',
    }
    if name == 'browser':
        fields = (FAILURE_LINE, LIFECYCLE_LINE, STARTUP_LINE, ATTEMPT_LINE)
        report['browserEvidence'] = [line for line in text.splitlines()
                                     if any(field.fullmatch(line) for field in fields)]
        report['reproduce'] = 'python3 tests/run_browser.py --chrome google-chrome --completion --timings'
        if '--devtools-startup' in result.args:
            report['reproduce'] += ' --devtools-startup'
        for line in report['browserEvidence']:
            print(line, file=sys.stderr, flush=True)
    path.write_text(json.dumps(report, indent=2) + '\n')


def execute(plan, verbose=False, artifact=None):
    plan = list(plan)
    beginning = perf_counter()
    for index, (name, cmd) in enumerate(plan):
        started = perf_counter()
        try:
            if None in cmd:
                raise FileNotFoundError('Chromium required. Set CHROME_BINARY.')
            result = subprocess.run(cmd, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        except OSError as error:
            result = subprocess.CompletedProcess(cmd, 2, stdout=str(error).encode())
        if result.returncode:
            print(f'{name} failed ({result.returncode}) after {perf_counter() - started:.2f}s. '
                  f'Jobs passed: {index}, {len(plan) - index - 1} not run after failure.', file=sys.stderr, flush=True)
            if artifact:
                try:
                    failure_report(artifact, name, result)
                except (OSError, subprocess.CalledProcessError):
                    print('Could not save failure metadata.', file=sys.stderr)
            else:
                sys.stderr.buffer.write(result.stdout)
            return result.returncode if result.returncode > 0 else 128 - result.returncode
        detail = result.stdout.decode(errors='replace').strip() if verbose else concise(name, result.stdout)
        suffix = '' if detail == 'passed' else f'  {detail}'
        print(f'{name} {perf_counter() - started:.2f}s  passed{suffix}', flush=True)
    print(f'Jobs passed: {len(plan)} in {perf_counter() - beginning:.2f}s.', flush=True)
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tier', nargs='?', default='auto', choices=('auto', 'smoke', 'targeted', 'full', 'ci'))
    parser.add_argument('--reliability', action='store_true', help='Full local release review only')
    parser.add_argument('--devtools-startup', action='store_true', help='CI diagnostic only: one real-clock pair')
    parser.add_argument('--failure-report', type=Path, help='CI-only shareable failure metadata')
    parser.add_argument('--target', action='append', default=[], choices=sorted(TARGETS))
    parser.add_argument('--base', help='Infer targets from merge base and current working tree')
    parser.add_argument('--verbose', action='store_true', help='Show successful child output including Activity reports')
    parser.add_argument('--plan', action='store_true', help='Show commands without executing them')
    parser.add_argument('--node', default='node')
    parser.add_argument('--chrome', default=os.environ.get('CHROME_BINARY'))
    args = parser.parse_args()
    if args.devtools_startup and args.tier != 'ci':
        parser.error('Startup observation requires ci')
    if args.target and args.tier != 'targeted':
        parser.error('Explicit targets require targeted')
    if args.base is not None and args.tier not in ('auto', 'targeted', 'ci'):
        parser.error('Base requires auto, targeted or ci')
    if args.reliability and (args.tier != 'full' or os.environ.get('CI')):
        parser.error('Reliability requires explicit local full regression')
    if args.tier == 'ci':
        if not args.base or args.verbose or not (args.plan or args.failure_report):
            parser.error('CI requires a comparison base, concise output and a failure report')
    elif args.failure_report:
        parser.error('Failure report is for CI only')
    if not __debug__:
        parser.error('Enable Python assertions')
    targets = {args.tier}
    base = 'HEAD'
    if args.tier in ('auto', 'ci', 'targeted'):
        targets = set(args.target)
        if args.tier != 'targeted' or args.base is not None:
            try:
                base = comparison_base(args.base or 'HEAD')
                targets.update(scope(changed(base)))
            except subprocess.CalledProcessError:
                if args.tier == 'ci':
                    parser.error('Cannot verify the PR comparison base')
                print('Cannot resolve changed paths. Using full regression.', file=sys.stderr)
                targets.add('full')
        targets = resolve_targets(args.tier, targets)
    if args.devtools_startup:
        print('DevTools startup diagnostic only — one root/nested pair', flush=True)
        browser = dict(jobs({'full'}, args.node, find_chrome(args.chrome), base, ci=True))['browser']
        plan = [('browser', [*browser, '--devtools-startup', '--timings'])]
    else:
        print(f'{args.tier} regression — ' + ', '.join(sorted(targets)), flush=True)
        plan = list(jobs(targets, args.node, find_chrome(args.chrome), base, args.reliability, ci=args.tier == 'ci'))
    selected = dict(plan)
    omitted = [name for name, _ in jobs({'full'}, args.node, args.chrome) if name not in selected]
    print(f'Jobs selected: {len(plan)}. No evidence reused.', flush=True)
    if omitted:
        print('Standard jobs omitted by scope or substitution — ' + ', '.join(omitted), flush=True)
    if args.plan:
        print('Plan only — 0 jobs executed.')
        for name, cmd in plan:
            print(name, *cmd)
        return 0
    return execute(plan, args.verbose, args.failure_report)


if __name__ == '__main__':
    sys.exit(main())
