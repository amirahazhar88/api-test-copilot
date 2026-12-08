import 'dotenv/config';
import OpenAI from 'openai';
import type { TestCase } from './runTests.js';

const client = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});

export async function draftTestCases(validBooking: object): Promise<TestCase[]> {
    const res = await client.chat.completions.create({
        model: 'gemini-3.5-flash-lite',
        messages: [
            {
                role: 'system',
                content: `You are a QA engineer designing positive and negative tests for a booking API.
        Reply with only a JSON array, with no explanation and no code fences.
Each item has the shape: { "name": string, "input": <full booking object>, "expectedStatus": number}.
                Give 6 cases.Each case changes exactly one field from the valid booking.` 
            },
            {
                role: 'user',
                content: `Valid booking: ${JSON.stringify(validBooking)}`
            },
        ],
    });

     const text = res.choices[0]?.message.content ?? '[]';
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned) 
}