"""Serve diagnostic-only copies of selected startup sources."""
from io import BytesIO
from pathlib import Path


BOOT_PROBE = """<script>
globalThis.__startupStages = [];
globalThis.__startupMark = stage => __startupStages.push([stage, Math.round(performance.now() * 10) / 10]);
__startupMark('shell-script');
addEventListener('error', event => __startupMark(event.error ? 'browser-exception' : 'resource-error'));
addEventListener('unhandledrejection', () => __startupMark('unhandled-rejection'));
addEventListener('DOMContentLoaded', () => __startupMark('dom-content-loaded'));
addEventListener('load', () => __startupMark('window-load'));
</script>"""


def mark(name):
    return f"globalThis.__startupMark?.('{name}');"


def insert(source, anchor, prefix='', suffix=''):
    if source.count(anchor) != 1:
        raise ValueError(f'A startup diagnostic anchor changed: {anchor}')
    return source.replace(anchor, f'{prefix}{anchor}{suffix}', 1)


def diagnostic_source(request_path, file):
    if request_path.endswith('/index.html') or request_path in ('/', '/comic-finder/'):
        if file.is_dir():
            file = file / 'index.html'
        return insert(file.read_text(), '<script type="module"', prefix=BOOT_PROBE), 'text/html'
    if request_path.endswith('/js/app.mjs'):
        source = file.read_text()
        phases = {
            "const form = document.querySelector('#search');": 'app-module',
            "const choices = ['Any grading company',": 'controls-defaults-start',
            "form.addEventListener('input',": 'event-registration-start',
            '  syncControls();\n  logger.emit(': 'event-registration-end',
            "  directory = await loadDirectory": 'initial-directory-start',
            "  logger.emit('metadata.ready');": 'directory-assigned',
            "  logger.emit('app.ready',": 'form-active',
            "  logger.emit('metadata.failed',": 'initialization-rejected',
            '    result = generateSearch(criteria, directory);': 'first-plan-start',
            '  renderResults(content, result);': 'first-render-start',
        }
        for anchor, stage in phases.items():
            source = insert(source, anchor, prefix=mark(stage) + '\n')
        source = insert(source, '  renderResults(content, result);', suffix='\n' + mark('render-complete'))
        source = insert(source, "function syncControls() {", suffix='\n' + mark('sync-default-controls'))
        return source, 'text/javascript'
    if request_path.endswith('/js/planner-core.mjs'):
        source = file.read_text()
        source = insert(source, 'const adapters = new Map([', prefix=mark('search-module') + '\n')
        source = insert(source, 'const record = value', prefix=mark('registry-constructed') + '\n')
        return source, 'text/javascript'
    if request_path.endswith('/js/search.mjs'):
        source = file.read_text()
        source = insert(source, '  const response = await fetch', prefix=mark('metadata-fetch-start') + '\n')
        source = insert(source, '  if (!response.ok)', prefix=mark('metadata-fetch-resolved') + '\n')
        source = insert(source, '  const body = await response.text();', prefix=mark('body-json-start') + '\n')
        source = insert(source, '  const parsed = JSON.parse(body);', suffix='\n' + mark('body-json-end'))
        source = insert(source, '  const contract = validateRuntimeContract(parsed);', suffix='\n' + mark('contract-validated'))
        return source.replace('  return validateDirectory(contract);', '  const directory = validateDirectory(contract);\n' + mark('directory-validated') + '\nreturn directory;'), 'text/javascript'
    return None


def instrumented_response(handler, path):
    replacement = diagnostic_source(path, Path(handler.translate_path(path)))
    if replacement is None:
        return None
    source, content_type = replacement
    data = source.encode()
    handler.send_response(200)
    handler.send_header('Content-Type', content_type)
    handler.send_header('Content-Length', str(len(data)))
    handler.end_headers()
    return BytesIO(data)
