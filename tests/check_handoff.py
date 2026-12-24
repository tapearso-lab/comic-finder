"""Check that the session handoff names the revision it was written against (DOC11)."""
import re
import subprocess
from pathlib import Path

HANDOFF = 'docs/SESSION_HANDOFF.md'


def check_handoff(repo='.', path=HANDOFF):
    """Return the base revision named by the handoff after validating it.

    The handoff is committed together with the work it describes, so a committed
    handoff must name the parent of the commit that last changed it. A handoff with
    uncommitted edits must name HEAD, which becomes that commit's parent.
    """
    def git(*args):
        result = subprocess.run(['git', '-C', str(repo), *args], capture_output=True, text=True)
        assert result.returncode == 0, (path, args, result.stderr.strip())
        return result.stdout.strip()

    match = re.search(r'(?<![0-9a-f])[0-9a-f]{40}(?![0-9a-f])', (Path(repo) / path).read_text())
    assert match, f'{path} must name its base revision as a full 40-character SHA'
    base = git('rev-parse', '--verify', match.group() + '^{commit}')
    head = git('rev-parse', 'HEAD')
    if git('status', '--porcelain', '--', path):
        expected, state = head, 'uncommitted changes name HEAD'
    else:
        last = git('log', '-1', '--format=%H', '--', path)
        expected, state = git('rev-parse', last + '^'), 'committed handoff names the parent of its last commit'
    assert base == expected, f'{path} names {base[:12]} but {state} ({expected[:12]})'
    return base
