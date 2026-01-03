import * as dotenv from 'dotenv';
dotenv.config();

console.log('ANTHROPIC_API_KEY exists:', !!process.env.ANTHROPIC_API_KEY);
console.log('Key length:', process.env.ANTHROPIC_API_KEY?.length);
console.log('Key prefix:', process.env.ANTHROPIC_API_KEY?.substring(0, 20));
