import { batchBenchmark } from './batch-benchmark.mjs';

const report = await batchBenchmark({
  full: !process.argv.includes('--quick'),
  progress: stage => process.stderr.write(stage + '\n'),
});
console.log(JSON.stringify(report, null, 2));
