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

from run_browser import FAILURE_LINE, LIFECYCLE_LINE, browser_evidence, completion_result, run
from run_regression import execute, jobs, resolve_targets, scope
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


def main():
    if not __debug__:
        raise RuntimeError('Enable assertions')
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
