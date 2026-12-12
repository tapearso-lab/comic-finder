import { benchmark } from './benchmark.mjs';
import { batchBenchmark } from './batch-benchmark.mjs';

const button = document.querySelector('#run');

const batch = document.querySelector('#batch');
const capacity = document.querySelector('#capacity');
const status = document.querySelector('#status');
const results = document.querySelector('#results');

async function run(probe, options) {
  button.disabled = true;
  batch.disabled = true;
  results.textContent = '';
  try {
    const report = await probe({ ...options, progress: stage => { status.textContent = stage; } });
    results.textContent = JSON.stringify(report, null, 2);
    status.textContent = 'Benchmark complete';
  } catch (error) {
    status.textContent = `Benchmark failed (${error.name})`;
  } finally {
    button.disabled = false;
    batch.disabled = false;
  }
}

button.addEventListener('click', () => run(benchmark, { capacityCheck: capacity.checked }));
batch.addEventListener('click', () => run(batchBenchmark, { full: true }));
batch.dataset.ready = 'true';
