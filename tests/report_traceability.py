"""Validate evidence/test links and report coverage using the suite's registered IDs."""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
CLASSES = ('full', 'partial', 'uncovered', 'planned', 'manual', 'insufficient')


def read(relative):
    return json.loads((ROOT / relative).read_text())


def verify_source(reference):
    name, _, anchor = reference.partition('#')
    path = ROOT / name
    assert path.is_file(), reference
    content = path.read_text()
    if anchor:
        headings = Counter()
        anchors = set()
        for title in re.findall(r'^#{1,6} (.+)$', content, re.M):
            slug = ''.join(ch for ch in title.lower() if ch.isalnum() or ch in ' _-').replace(' ', '-')
            suffix = f'-{headings[slug]}' if headings[slug] else ''
            anchors.add(slug + suffix)
            headings[slug] += 1
        assert anchor in anchors, reference
    return content


def category(evidence):
    keys = evidence['scope'].get('inputs', {})
    if any(name in keys and keys[name] for name in ('priceMin', 'priceMax')):
        return 'pricing'
    if any(name in keys and keys[name] for name in ('gradeMin', 'gradeMax', 'gradingCompanies', 'gradingSelection')):
        return 'grading'
    if keys.get('issue'):
        return 'issue'
    if keys.get('title') or keys.get('keywords'):
        return 'title'
    return evidence['kind']


def fixture_ids(scenarios, dealers):
    ids = set()
    for fixture in read('tests/dealer-fixtures.json'):
        fixture_id = fixture['id']
        assert fixture_id not in ids, fixture_id
        ids.add(fixture_id)
        if 'source' in fixture:
            assert any(row['id'] == fixture['source'] and fixture_id in row['tests'] for row in scenarios)
        else:
            evidence_id = fixture['evidenceId']
            assert any(evidence_id in dealers[row['dealer']]['evidence'] for row in fixture['expected'])
    return ids


def inventory(index, dealers, implemented):
    explicit = index['scenarios']
    yield from explicit
    for dealer_id, dealer in dealers.items():
        evidence = dealer['evidence']
        mapped = index['implemented'].get(dealer_id, {})
        retained = set(index.get('retainedPlans', {}).get(dealer_id, []))
        assert retained <= evidence.keys() and not retained.intersection(mapped)
        assert mapped.keys() <= evidence.keys(), dealer_id
        assert all(evidence[key]['kind'] == 'browser' for key in mapped)
        aliases = {alias for row in explicit if row['component'] == dealer_id for alias in row.get('aliases', [])}
        assert aliases <= evidence.keys(), dealer_id
        for evidence_id, record in evidence.items():
            if evidence_id in aliases:
                continue
            tests = mapped.get(evidence_id, [])
            status = 'partial' if tests else 'manual' if dealer_id in index.get('deferred', {}) else 'planned'
            manual = 'Run only if new live evidence is required. Inventory and dealer enforcement remain external.'
            if dealer_id in implemented and not tests and evidence_id not in retained:
                assert evidence_id in {'form', 'fallback', 'basic-form', 'homepage-discovery', 'advanced-form',
                                       'basic-matches', 'hulk-replay'}, (dealer_id, evidence_id)
                status = 'manual'
                manual = 'Discovery, an unimplemented alternate route, or a historical replay with unverified filter state.'
            if dealer_id == 'mycomicshop' and evidence_id == 'grade-boundaries':
                status = 'insufficient'
                manual = 'MCS-08/09 lack complete original settings. The reconciled 8.0 bounds have separate records.'
            if dealer_id == 'wtc-comics' and evidence_id == 'blank-search-grade':
                manual = 'Empty blank-keyword facet response is inconclusive. Preserve the catalog positive control.'
            if record['kind'] == 'discovery':
                manual = 'Captured interface only. Derive local parameter fixtures after route selection and verify live only where needed.'
            if dealer_id in index.get('deferred', {}):
                manual = 'Archived Phase 1 evidence. Reconsider under the documented Phase 2 criteria.'
            yield {
                'id': evidence_id, 'component': dealer_id, 'category': category(record),
                'source': record['source'], 'evidenceIds': [evidence_id],
                'testRefs': record.get('testRefs', []), 'date': record['date'],
                'scope': record['scope'], 'finding': record['finding'], 'tests': tests,
                'coverage': status, 'before': 'planned' if dealer_id in index.get('baselinePlanned', []) else status,
                'beforeLocal': ('n/a' if dealer_id in index.get('baselinePlanned', []) else
                                'partial' if any(t.startswith('drc-fixture-') for t in tests) else
                                'complete' if tests else 'n/a'),
                'local': 'complete' if tests else 'n/a',
                'manual': manual,
            }


def summary(rows, by):
    print(f'\nBy {by}')
    print('Group | Total | Full | Partial | Uncovered | Planned | Manual | Insufficient | Complete local before → after')
    for name in sorted({row[by] for row in rows} | {'all'}):
        selected = rows if name == 'all' else [row for row in rows if row[by] == name]
        before = Counter(row['before'] for row in selected)
        after = Counter(row['coverage'] for row in selected)

        def ratio(field, counts):
            eligible = sum(counts[key] for key in ('full', 'partial', 'uncovered'))
            complete = sum(row[field] == 'complete' for row in selected)
            return f'{complete}/{eligible} ({complete / eligible:.1%})' if eligible else '—'

        print(' | '.join(map(str, [name, len(selected), *(after[key] for key in CLASSES),
                                   f'{ratio("beforeLocal", before)} → {ratio("local", after)}'])))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    output = parser.add_mutually_exclusive_group()
    output.add_argument('--details', action='store_true', help='Print the evidence inventory as JSON')
    output.add_argument('--brief', action='store_true', help='Print only portfolio totals')
    args = parser.parse_args()
    registration = json.loads(sys.stdin.readline())
    assert len(set(registration)) == len(registration), 'Duplicate registered tests'
    assert re.fullmatch(r'\d+ passed, 0 failed, \d+ skipped\.', sys.stdin.readline().strip()), 'Suite did not pass'
    tests = set(registration)
    index = read('tests/traceability.json')
    assert index['version'] == 1
    dealers = {item['id']: item for item in read('data/dealers.json')['dealers']}
    active_adapters = {key for key, dealer in dealers.items()
                       if dealer['lifecycle']['implementation']['status'] in {'inProgress', 'implemented'}}
    assert set(index['implemented']) == active_adapters
    deferred = {}
    for dealer_id, reference in index.get('deferred', {}).items():
        assert dealer_id not in dealers, dealer_id
        content = verify_source(reference).split('## Archived directory record', 1)[1]
        record = json.loads(content.split('```json', 1)[1].split('```', 1)[0])
        assert record['id'] == dealer_id
        deferred[dealer_id] = record
    dealers.update(deferred)
    fixtures = fixture_ids(index['scenarios'], dealers)
    assert fixtures <= tests, ('Missing registered fixtures', sorted(fixtures - tests))
    rows = list(inventory(index, dealers, active_adapters))
    ids = set()
    reverse = defaultdict(list)
    for row in rows:
        key = (row['component'], row['id'])
        assert key not in ids, key
        ids.add(key)
        assert row['before'] in CLASSES and row['coverage'] in CLASSES
        assert row['component'] == 'shared' or row['component'] in dealers, key
        covered = row['coverage'] in {'full', 'partial'}
        assert covered == bool(row['tests']), key
        assert row['coverage'] != 'uncovered', key
        assert row['coverage'] not in {'manual', 'insufficient', 'partial'} or row.get('manual'), key
        assert set(row['tests']) <= tests, (key, set(row['tests']) - tests)
        source = verify_source(row['source'])
        if 'evidenceIds' not in row:
            assert row['id'] in source or row['id'] in {'physical-iphone', 'clipboard-manual-fallback'}, key
        for test in row['tests']:
            reverse[test].append('/'.join(key))
        row['implementation'] = ('deferred' if row['component'] in deferred else
                                 dealers[row['component']]['lifecycle']['implementation']['status']
                                 if row['component'] in active_adapters else
                                 'implemented' if row['component'] == 'shared' else 'planned')
        row['eligibility'] = row['coverage'] not in {'manual', 'insufficient'}
        row.setdefault('beforeLocal', 'complete' if row['before'] == 'full' or row['id'] == 'T8A'
                       else 'partial' if row['before'] == 'partial' else 'n/a')
        row.setdefault('local', 'complete' if covered else 'n/a')
    assert fixtures <= reverse.keys(), 'Unlinked fixture'
    if args.details:
        print(json.dumps({'scenarios': rows, 'testsToEvidence': reverse}, indent=2))
        return
    if args.brief:
        counts = Counter(row['coverage'] for row in rows)
        eligible = sum(counts[key] for key in ('full', 'partial', 'uncovered'))
        complete = sum(row['local'] == 'complete' for row in rows)
        print(f'{len(rows)} scenarios, {len(reverse)} referenced tests, {len(fixtures)} fixtures, '
              f'{complete}/{eligible} locally complete, {counts["uncovered"]} uncovered.')
        return
    summary(rows, 'component')
    summary(rows, 'category')
    grouped = [
        {**row, 'portfolio': 'deferred' if row['component'] in deferred else
         row['component'] if row['component'] in active_adapters | {'shared'} else 'unimplemented'}
        for row in rows
    ]
    summary(grouped, 'portfolio')
    print(f'\n{len(rows)} traceable scenarios, {len(reverse)} referenced tests, {len(fixtures)} shared fixtures.')
    print('Use --details for individual evidence, exceptions, manual requirements, and reverse links.')


if __name__ == '__main__':
    main()
