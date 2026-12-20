"""Run the CLI suite once and validate its registrations against the evidence index."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--node', default='node', help='Node executable')
    output = parser.add_mutually_exclusive_group()
    output.add_argument('--tables', action='store_true', help='Show coverage breakdowns')
    output.add_argument('--details', action='store_true', help='Write evidence JSON to stdout')
    args = parser.parse_args()
    if not __debug__:
        parser.error('Traceability requires Python assertions. Disable optimization.')

    # Inherit stderr so the original failure details survive even a partial run.
    suite = subprocess.run([args.node, HERE / 'suite.mjs', '--run-with-ids'], stdout=subprocess.PIPE)
    if suite.returncode:
        # Leave the summary visible without dumping hundreds of registered IDs.
        first, separator, rest = suite.stdout.partition(b'\n')
        sys.stderr.buffer.write(rest if first.startswith(b'["') and separator else suite.stdout)
        print(f'CLI exited with status {suite.returncode}. Traceability skipped.', file=sys.stderr)
        return suite.returncode

    lines = suite.stdout.decode('utf-8').splitlines()
    try:
        ids, summary, parity = lines
        registered = json.loads(ids)
        result = re.fullmatch(r'(\d+) passed, 0 failed, (\d+) skipped\.', summary)
        if (not isinstance(registered, list) or not registered or not result
                or sum(map(int, result.groups())) != len(registered)
                or not re.fullmatch(r'\d+ exact model comparisons, \d+ distinct inputs\.', parity)):
            raise ValueError('Incomplete or inconsistent suite totals')
    except ValueError as error:
        print(f'Invalid CLI result ({error})', file=sys.stderr)
        sys.stderr.buffer.write(suite.stdout)
        return 1

    stream = sys.stderr if args.details else sys.stdout
    print(f'{len(registered)} registered. {summary}\n{parity}', file=stream, flush=True)
    flags = [] if args.tables else ['--details' if args.details else '--brief']
    return subprocess.run([sys.executable, HERE / 'report_traceability.py', *flags],
                          input=suite.stdout).returncode


if __name__ == '__main__':
    status = main()
    sys.exit(status if status >= 0 else 128 - status)
