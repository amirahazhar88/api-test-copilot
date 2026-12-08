import 'dotenv/config';
import { testCases } from './testCases.js';
import { runTestCases, writeReport } from './runTests.js';

const results = await runTestCases(testCases);
await writeReport(results);
console.log('Done. See report.md');