import 'dotenv/config';
import * as readline from 'node:readline/promises';
import { validBooking } from './testCases.js';
import { draftTestCases } from './draftCases.js';
import { runTestCases, writeReport } from './runTests.js';

// 1. Ask Gemini to draft test cases
console.log('Asking Gemini to draft test cases...');
const cases = await draftTestCases(validBooking);

// 2. Show them to the human
console.log('\nGemini proposes these test cases:');

for (const tc of cases) {
        console.log(`- ${tc.name} (expected ${tc.expectedStatus})`);
        console.log(`  Input: ${JSON.stringify(tc.input)}`);
}

// 3. Human approval gate
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const answer = await rl.question('\nRun them? (y/n) ');
rl.close();

if (answer.trim().toLowerCase() !== 'y') {
    console.log('Cancelled. Nothing was run.');
    process.exit(0);
}

// 4. Run and report
const results = await runTestCases(cases);
await writeReport(results);
console.log('Done. See report.md');