import 'dotenv/config';
import OpenAI from 'openai';
import { toolDefinitions, toolFunctions } from './tools.js';

const client = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});

const userPrompt = process.argv[2] ?? 'List all bookings';

const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    {
        role: 'system', content: `You are a QA engineer testing the Restful Booker API.
Rules:
- Never invent test data. Use only the values the user gives you.
- If a required value is missing, do not call the tool. Ask the user for it instead.` },
    { role: 'user', content: userPrompt },
];

for (let i = 0; i < 10; i++) {          // at most 10 rounds, so it can't loop forever
    const res = await client.chat.completions.create({ model: 'gemini-3.5-flash-lite', messages, tools: toolDefinitions });
    const message = res.choices[0]?.message;
    if (!message) break;

    messages.push(message);               // MUST save Gemini's reply first

    if (!message.tool_calls) {            // no tool requested = Gemini is done
        console.log(message.content);
        break;
    }

    for (const call of message.tool_calls) {
        if (call.type !== 'function') continue;

        const name = call.function.name;
        const args = JSON.parse(call.function.arguments);   // arguments arrive as a JSON string
        console.log('Tool call:', name, args);

        const fn = toolFunctions[name]; // look up the function by name i.e getBookings or createBooking
        const result = fn
            ? await fn(args)
            : { error: `Unknown tool: ${name}` };
        messages.push({
            role: 'tool',
            tool_call_id: call.id,
            content: JSON.stringify(result),
        })
    }
}