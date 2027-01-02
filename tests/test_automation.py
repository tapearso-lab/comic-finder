"""Offline orchestration checks. No Chrome, network, or real reliability launches."""
from contextlib import redirect_stderr, redirect_stdout
from io import BytesIO, StringIO, TextIOWrapper
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from types import SimpleNamespace
from unittest.mock import patch

from check_handoff import HANDOFF, check_handoff
from run_browser import FAILURE_LINE, LIFECYCLE_LINE, browser_evidence, completion_result, run
from run_regression import main as runner, concise, execute, jobs, resolve_targets, scope
from startup_probe import diagnostic_source, mark
from run_reliability import MOUNTS, PAIRS, command, round_report, summarize


def sample(pair):
    totals = '366 passed, 0 failed, 0 skipped. 1848 exact model comparisons, 813 distinct inputs.'
    lines = ['Controlled CPU pressure: 6 workers'] if pair.endswith('-6') else []
    for mount in MOUNTS:
        if pair == 'standard':
            lines.append(f'{mount} {totals}')
            continue
        data = dict(clockMode=pair.split('-')[0], summary=totals, status='passed',
                    events=[{'event': 'navigation'}],
                    trace=json.dumps(dict(label='WTC', controlsDisabled=False, stages=[['form-active', 1]])))
        lines.extend([f'{mount} CDP {json.dumps(data)}', f'{mount} elapsed 1.000 s'])
    return ('\n'.join(lines) + '\n').encode()


def check_browser_failure(folder):
    chrome = 'google-chrome'
    plan = dict(jobs({'full'}, 'node', chrome))
    assert plan['browser'][-2:] == ['--chrome', chrome]
    assert all(plan[name][2] == chrome for name in ('storage', 'capture', 'workspace'))
    options = SimpleNamespace(completion=False, development=None, instrument_startup=False, only_wtc=False,
                              warm_wtc=False, cdp_clock=None)
    server = SimpleNamespace(server_port=1234, test_path=MOUNTS[0], document_status=0,
                             module_status=0, metadata_responses={})
    raw = StringIO()
    with redirect_stdout(raw):
        for mount, code, out, err in [
            (MOUNTS[0], -6, '', 'No usable sandbox! PRIVATE_FIXTURE'),
            (MOUNTS[1], 0, '<html>PRIVATE_FIXTURE</html>', 'PRIVATE_FIXTURE tests/PRIVATE_FIXTURE.py:5'),
        ]:
            server.test_path = mount
            server.document_status = 200 if not code else 0
            with patch('run_browser.subprocess.run', return_value=subprocess.CompletedProcess([], code, out, err)):
                assert not run(chrome, server, mount, options)
    assert raw.getvalue().count('No test summary') == 2
    assert 'PRIVATE_FIXTURE' in raw.getvalue()
    report = folder / 'browser.json'
    errors = TextIOWrapper(BytesIO())
    with redirect_stderr(errors):
        child = [sys.executable, '-c', f'print({raw.getvalue()!r}); raise SystemExit(1)']
        assert execute([('browser', child)], artifact=report) == 1
    data = json.loads(report.read_text())
    first, second = data['browserEvidence']
    assert len(data['mounts']) == 2 and not data['locations']
    assert 'exit=-6 document=0' in first and 'dom=empty' in first and 'signature=sandbox' in first
    assert 'exit=0 document=200' in second and 'dom=other' in second and 'signature=unknown' in second
    assert first.encode() in errors.buffer.getvalue()
    assert 'PRIVATE_FIXTURE' not in report.read_text() and b'PRIVATE_FIXTURE' not in errors.buffer.getvalue()
    server.module_status = 200
    server.metadata_responses = {200: 1}
    timeout = browser_evidence(server, 'timeout', b'<p id="summary">', None)
    assert FAILURE_LINE.fullmatch(timeout) and 'module=200 metadata=1 dom=pending' in timeout
    assert not FAILURE_LINE.fullmatch(timeout + ' PRIVATE_FIXTURE')


def check_completion(folder):
    hosted = dict(jobs({'full'}, 'node', 'chrome', ci=True))['browser']
    assert hosted[-3:] == ['--completion', '--node', 'node']
    assert '--completion' not in dict(jobs({'full'}, 'node', 'chrome'))['browser']
    server = SimpleNamespace(test_path=MOUNTS[0], document_status=200, module_status=200,
                             metadata_responses={200: 4})
    progress = dict(registered=366, passed=366, failed=0, skipped=0, width=0)
    summary = '366 passed, 0 failed, 0 skipped. 1848 exact model comparisons, 813 distinct inputs.'
    success = dict(stage='suite', status='passed', summary=summary, progress=progress)

    def check(data):
        stderr = ':ERROR:dbus/bus.cc PRIVATE_FIXTURE\n:WARNING:PRIVATE_FIXTURE'
        return completion_result(server, subprocess.CompletedProcess([], 0, json.dumps(data), stderr))

    with redirect_stdout(StringIO()) as output:
        assert check(success)
        assert output.getvalue() == f'{MOUNTS[0]} {summary}\n'
        assert not check(dict(success, progress=dict(progress, registered=367)))
        assert not check(dict(success, status='failed'))
        assert not check(dict(success, summary='Running…'))
        assert not check(dict(success, progress=None))
    with redirect_stdout(StringIO()) as raw:
        assert not check(dict(stage='deadline', ready='complete', chromeExit='running', summary='Running…',
                              progress=dict(registered=81, passed=80, failed=0, width=390, controls=True),
                              events=[{'event': 'exception'}, {'event': 'loadingFailed'}]))
    line, = LIFECYCLE_LINE.findall(raw.getvalue())
    assert 'width=390 controls=disabled' in line and 'exceptions=1 networkFailures=1' in line
    assert 'errors=1 warnings=1 unclassified=1' in line
    assert not LIFECYCLE_LINE.fullmatch(line + ' PRIVATE_FIXTURE')
    report = folder / 'pending.json'
    errors = TextIOWrapper(BytesIO())
    with redirect_stderr(errors):
        child = [sys.executable, '-c', f'print({raw.getvalue()!r}); raise SystemExit(1)']
        assert execute([('browser', child)], artifact=report) == 1
    saved = json.loads(report.read_text())
    assert saved['mounts'] == [[MOUNTS[0], 'Running…']]
    evidence, lifecycle = saved['browserEvidence']
    assert 'driverExit=0' in evidence and 'dom=pending' in evidence and 'signature=dbus' in evidence
    assert lifecycle == line and 'PRIVATE_FIXTURE' not in report.read_text()
    assert b'PRIVATE_FIXTURE' not in errors.buffer.getvalue()


    # #087C-TEST-1 / T24–T27. Simulate the driver boundary before navigation.
    server.document_status = server.module_status = 0
    server.metadata_responses = {}
    server.server_port = 1234
    options = SimpleNamespace(completion=True, cdp_clock='real', node='node', development=None,
                              instrument_startup=False, only_wtc=False, warm_wtc=False,
                              devtools_startup=False, startup_retry_delay=2)
    stalled = dict(stage='devtools-launch', chromeExit='running', diagnostic='Chrome did not expose CDP',
                   startup=dict(discoveryEndMs=9000, polls=4, missing=4, empty=0, denied=0, other=0,
                                processError=0, finalExit=0, stderrLines=1))
    failed = dict(success, status='failed', progress=dict(progress, failed=1, passed=365))

    def simulate(results, expected, attempts, stderr='dbus/bus.cc PRIVATE_FIXTURE\n'):
        profiles = []

        def launch(cmd, **kwargs):
            assert kwargs['timeout'] == 30
            profile = Path(cmd[3])
            assert profile.is_dir() and profile not in profiles and not any(p.exists() for p in profiles)
            data = results[len(profiles)]
            profiles.append(profile)
            return subprocess.CompletedProcess(cmd, int(data != success), json.dumps(data), stderr)

        with redirect_stdout(StringIO()) as log, patch('run_browser.subprocess.run', launch), \
                patch('time.sleep') as pause:
            assert run('chrome', server, server.test_path, options) is expected
        assert len(profiles) == attempts and not any(p.exists() for p in profiles)
        if attempts == 2:
            pause.assert_called_once_with(2)
        else:
            pause.assert_not_called()
        return log.getvalue()

    # #094-C3a. Only bounded browser inventory numbers and source lines may
    # accompany a failed run. Do not publish the error, test inputs or stack.
    private = 'PRIVATE_FIXTURE'
    failure = dict(failed, failures=private, summary=private,
                   progress=dict(progress, failed=2, passed=364, failureCases=[
                       [8, 672], [9, 0], [True, 1], [0, 10], [367, 5], [1, -1],
                       [10, private], [1, 1000000], private, [42]]))
    output = simulate([failure], False, 1)
    totals = '364 passed, 2 failed, 0 skipped. 1848 exact model comparisons, 813 distinct inputs.'
    assert totals in simulate([dict(failure, summary=totals)], False, 1)
    assert private not in simulate([dict(failure, summary=totals + private)], False, 1)
    expected = [f'{MOUNTS[0]} failed case={case} suiteLine={line}' for case, line in [(8, 672), (9, 0)]]
    assert [line for line in output.splitlines() if 'failed case=' in line] == expected
    assert private not in output
    assert 'failed case=' not in simulate([dict(failed, progress=dict(progress, failureCases=private))], False, 1)
    with redirect_stderr(TextIOWrapper(BytesIO())):
        raw = output + expected[0] + ' ' + private
        child = [sys.executable, '-c', f'print({raw!r}); raise SystemExit(1)']
        assert execute([('browser', child)], artifact=report) == 1
    assert [line for line in json.loads(report.read_text())['browserEvidence'] if 'failed case=' in line] == expected
    assert private not in report.read_text()
    simulate([success], True, 1)
    recovered = simulate([stalled, success], True, 2)
    assert 'PRIVATE_FIXTURE' not in recovered and 'signature=dbus' in recovered
    assert 'recovered' in recovered and summary in recovered and 'attempt=2' in recovered
    exhausted = simulate([stalled, stalled], False, 2)
    assert len(FAILURE_LINE.findall(exhausted)) == len(LIFECYCLE_LINE.findall(exhausted)) == 2
    assert 'exhausted' in exhausted and 'recovered' not in exhausted
    with redirect_stderr(TextIOWrapper(BytesIO())):
        child = [sys.executable, '-c', f'print({exhausted!r}); raise SystemExit(1)']
        assert execute([('browser', child)], artifact=report) == 1
    evidence = json.loads(report.read_text())['browserEvidence']
    assert len(evidence) == 8 and 'attempt=1' in evidence[3] and 'exhausted' in evidence[-1]
    assert 'PRIVATE_FIXTURE' not in report.read_text()
    assert 'recovered' in concise('browser', recovered.encode())
    for failure in (failed, {}, dict(stalled, diagnostic='unknown'), dict(stalled, stage='navigation'),
                    dict(stalled, progress=progress), dict(stalled, chromeExit=1),
                    dict(stalled, startup=dict(stalled['startup'], denied=1)),
                    dict(stalled, startup=dict(stalled['startup'], finalExit=1)),
                    dict(stalled, startup=dict(stalled['startup'], discoveryEndMs=8999))):
        simulate([failure], False, 1)
    simulate([stalled], False, 1, 'No usable sandbox!')
    simulate([dict(stalled, startup=dict(stalled['startup'], discoveryEndMs=9001)), failed], False, 2)


def check_targets():
    # #087B-3T. Guard the CLI boundary without launching real suites or browsers.
    with patch('run_regression.execute') as launch:
        for args in (['targeted', '--target', 'grants'], ['full'], ['auto'], ['ci', '--base', 'HEAD']):
            with patch.object(sys, 'argv', ['runner', *args, '--plan']), redirect_stdout(StringIO()) as output:
                with patch('run_regression.changed', return_value={'tests/run_regression.py'}):
                    assert runner() == 0
                assert 'Plan only' in output.getvalue() and '0 jobs executed' in output.getvalue()
        for args in (['targeted', '--target', ''], ['targeted', '--target', 'unknown'],
                     ['targeted', '--target', 'grants', '--target', 'full'], ['auto', '--target', 'metadata'],
                     ['targeted', '--target', 'automation', '--reliability']):
            with patch.object(sys, 'argv', ['runner', *args]), redirect_stderr(StringIO()):
                try:
                    runner()
                except SystemExit as error:
                    assert error.code == 2
                else:
                    raise AssertionError(args)
        launch.assert_not_called()
    assert resolve_targets('ci', scope(['tests/AGENTS.md', 'js/view.mjs'])) == {'full'}
    assert resolve_targets('auto', scope(['tests/AGENTS.md'])) == {'docs'}
    assert resolve_targets('targeted', set()) == {'full'}
    assert resolve_targets('targeted', {'grants', 'full'}) == {'full'}
    assert concise('gateway', b'# tests 4\n# pass 3\n# fail 0\n# skipped 1') == '4 tests, 3 pass, 0 fail, 1 skipped'
    assert concise('gateway', 'ℹ tests 1\nℹ pass 1'.encode()) == '1 tests, 1 pass'
    assert concise('storage', b'{"stage":"prepare","passed":2}\n{"passed":109}') == '111 checks passed'
    with patch.object(sys, 'argv', ['runner', 'targeted', '--target', 'grants']), \
            patch('run_regression.subprocess.run', return_value=subprocess.CompletedProcess([], 0, b'# pass 3')) as child, \
            redirect_stdout(StringIO()) as output:
        assert runner() == 0 and child.call_count == 1
        assert child.call_args.args[0] == ['node', '--test', 'tests/grants.test.mjs']
        summary = output.getvalue()
        assert '3 pass' in summary and 'Jobs passed: 1 in ' in summary and 'Plan only' not in summary
        assert 'No evidence reused' in summary and 'omitted' in summary and 'browser' in summary
    errors = TextIOWrapper(BytesIO())
    with patch.object(sys, 'argv', ['runner', 'targeted', '--target', 'grants', '--target', 'metadata']), \
            patch('run_regression.subprocess.run', return_value=subprocess.CompletedProcess([], 19, b'first')) as child, \
            redirect_stdout(StringIO()), redirect_stderr(errors):
        assert runner() == 19 and child.call_count == 1
        assert b'first' in errors.buffer.getvalue() and b'not run' in errors.buffer.getvalue()


def check_handoff_revision():
    # DOC11. The handoff names the parent of its last commit, or HEAD while it has uncommitted edits.
    with tempfile.TemporaryDirectory() as tmp:
        def git(*args):
            return subprocess.run(['git', '-C', tmp, '-c', 'user.name=t', '-c', 'user.email=t@example.com',
                                   '-c', 'commit.gpgsign=false', *args],
                                  check=True, capture_output=True, text=True).stdout.strip()

        def rejected(path, text):
            (Path(tmp) / path).write_text(text)
            try:
                check_handoff(tmp, path)
            except AssertionError:
                return True
            return False

        git('init', '-q')
        (Path(tmp) / 'work.txt').write_text('a')
        git('add', '.')
        git('commit', '-qm', 'base')
        base = git('rev-parse', 'HEAD')
        handoff = Path(tmp) / HANDOFF
        handoff.parent.mkdir()
        handoff.write_text(f'Main at `{base}`.\n')
        git('add', '.')
        git('commit', '-qm', 'handoff')
        assert check_handoff(tmp) == base
        (Path(tmp) / 'work.txt').write_text('b')
        git('commit', '-qam', 'later work')
        assert check_handoff(tmp) == base
        head = git('rev-parse', 'HEAD')
        older = f'Main at `{git("rev-parse", "HEAD~1")}`.\n'
        handoff.write_text(older)
        git('commit', '-qam', 'handoff naming an older revision')
        assert rejected(HANDOFF, older)
        git('reset', '-q', '--hard', head)
        handoff.write_text(f'Main at `{head}`.\n')
        assert check_handoff(tmp) == head
        for text in ('No revision.\n', f'Main at `{base[:12]}`.\n', 'Main at `' + '0' * 40 + '`.\n'):
            assert rejected(HANDOFF, text), text


def check_render_probe():
    # #087C-FE-1-R2. Instrument the real entry point without rewriting render arguments.
    app = Path(__file__).resolve().parents[1] / 'js/app.mjs'
    original = app.read_text()
    for mount in ('/', '/comic-finder/'):
        source, _ = diagnostic_source(mount + 'js/app.mjs', app)
        start, end = mark('first-render-start'), mark('render-complete')
        assert source.count(start) == source.count(end) == 1
        render = source.split(start)[1].split(end)[0].strip()
        assert render.startswith('renderResults(') and render.endswith(');') and render in original


def main():
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check_targets()
    check_handoff_revision()
    check_render_probe()
    assert resolve_targets('auto', {'hipcomic'}) == {'docs', 'hipcomic'}
    assert resolve_targets('ci', scope(['README.md'])) == {'docs'}
    for paths in ([], ['js/view.mjs'], ['tests/run_browser.py'], ['.github/workflows/regression.yml']):
        assert resolve_targets('ci', scope(paths)) == {'full'}
    plan = dict(jobs({'full'}, 'node', 'chrome', 'base', reliability=True))
    assert 'browser' not in plan and '--run' in plan['reliability']
    assert 'base' in plan['repository'] and 'base' in plan['whitespace']
    assert PAIRS == ('standard', 'real-0', 'virtual-0', 'virtual-6', 'real-6')
    for pair in PAIRS:
        cmd = command(pair, 'node', None)
        assert '--development' not in cmd and '--mount' not in cmd
        assert ('--pressure-workers' in cmd) == pair.endswith('-6')
        if pair != 'standard':
            assert cmd[cmd.index('--cdp-clock') + 1] == pair.split('-')[0]
            assert {'--instrument-startup', '--timings', '--diagnostics'} <= set(cmd)

    good = sample('real-0')
    for bad in [good.split(b'/comic-finder/')[0], good.replace(b'0 skipped', b'1 skipped'),
                good.replace(b'form-active', b'no-mark'), good.replace(b'"real"', b'"virtual"'),
                good.replace(b'366 passed', b'1 passed', 1), good.replace(b'CDP {', b'CDP ?')]:
        try:
            summarize('real-0', bad)
        except ValueError:
            continue
        raise AssertionError('Accepted incomplete evidence')

    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        check_browser_failure(folder)
        check_completion(folder)
        calls = []

        def fake(pair, output):
            calls.append(pair)
            output.write(sample(pair))
            return 0

        with redirect_stdout(StringIO()) as lines:
            assert round_report(folder, fake) == 0 and calls == list(PAIRS)
            assert round_report(folder) == 0 and len(lines.getvalue().splitlines()) == 10
        failed = folder / 'failed'
        failed.mkdir()
        failure = b'first synthetic failure\nsecond failure\n'
        errors = TextIOWrapper(BytesIO())
        with redirect_stderr(errors):
            def stop(pair, output):
                assert pair == 'standard'
                output.write(failure)
                return 17

            assert round_report(failed, stop) == 17
            assert (failed / 'standard.log').read_bytes() == failure
            assert failure in errors.buffer.getvalue()
            assert round_report(failed) == 17
            assert round_report(folder / 'missing') != 0
            report = folder / 'failure.json'
            child = [sys.executable, '-c', 'print("PRIVATE_FIXTURE tests/suite.mjs:99");raise SystemExit(11)']
            assert execute([('browser', child), ('unexpected', [])], artifact=report) == 11
            data = json.loads(report.read_text())
            assert data['exit'] == 11 and data['locations'] == ['tests/suite.mjs:99']
            assert 'PRIVATE_FIXTURE' not in report.read_text() and b'PRIVATE_FIXTURE' not in errors.buffer.getvalue()
    print('Passed orchestration, archive replay, failure propagation and artifact checks.')


if __name__ == '__main__':
    main()
