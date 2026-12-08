import 'dotenv/config';
import { createBooking } from './tools.js';
import { writeFile } from 'fs/promises';

export type TestCase = { name: string; input: object; expectedStatus: number };

export async function runTestCases(cases: TestCase[]) {
    const results = [];
    for (const tc of cases) {
        const result = await createBooking(tc.input);
        results.push({
            name: tc.name,
            input: tc.input,
            expected: tc.expectedStatus,
            actual: result.status,
            passed: result.status === tc.expectedStatus,
        });
    }
    return results;
}

export async function writeReport(results: Awaited<ReturnType<typeof runTestCases>>) {
    const passedCount = results.filter(r => r.passed).length;
    const failedCount = results.length - passedCount;

    const lines = results.map(r =>
        `- ${r.passed ? '✅' : '❌'} ${r.name} (expected ${r.expected}, got ${r.actual})`
    );

    const report = [
        '# Test Report',
        `Generated: ${new Date().toISOString()}`,
        '',
        `${passedCount} passed, ${failedCount} failed`,
        '',
        ...lines,
    ].join('\n');

    await writeFile('report.md', report);
}