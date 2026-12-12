import { benchmark } from './benchmark.mjs';

const exhaustive = process.argv.includes('--exhaustive');
const capacityCheck = process.argv.includes('--capacity-check');
const report = await benchmark({ exhaustive, capacityCheck, progress: stage => process.stderr.write(stage + '\n') });
console.log(JSON.stringify(report, null, 2));
