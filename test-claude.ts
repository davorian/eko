import Anthropic from '@anthropic-ai/sdk';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '.env') });

async function testClaude() {
  console.log('🚀 Testing Claude Sonnet 4 connection...\n');

  // Check if API key is set
  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_anthropic_api_key_here') {
    console.error('❌ Error: ANTHROPIC_API_KEY not set in .env file');
    console.log('\n💡 Please update your .env file with your actual Anthropic API key');
    console.log('   Get your key from: https://console.anthropic.com/');
    return;
  }

  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: 'You are a math tutor. A student asks: "What is 2 + 2?" Respond using the Socratic method - guide them to the answer rather than giving it directly. Keep it brief (max 2 sentences).',
        },
      ],
    });

    console.log('✅ Connection successful!\n');
    console.log('Claude Response:');
    console.log('-'.repeat(50));
    if (response.content[0].type === 'text') {
      console.log(response.content[0].text);
    }
    console.log('-'.repeat(50));

    console.log('\n📊 Token Usage:');
    console.log(`   Input tokens:  ${response.usage.input_tokens}`);
    console.log(`   Output tokens: ${response.usage.output_tokens}`);
    console.log(`   Total tokens:  ${response.usage.input_tokens + response.usage.output_tokens}`);

    // Calculate cost (Claude Sonnet 4 pricing)
    const inputCost = (response.usage.input_tokens / 1_000_000) * 3; // $3 per 1M input tokens
    const outputCost = (response.usage.output_tokens / 1_000_000) * 15; // $15 per 1M output tokens
    const totalCost = inputCost + outputCost;

    console.log(`\n💰 Cost:          $${totalCost.toFixed(6)}`);

    // Estimate monthly cost for 100 users
    const messagesPerUser = 100; // ~100 messages per month
    const avgTokensPerMessage = response.usage.input_tokens + response.usage.output_tokens;
    const monthlyTokens = avgTokensPerMessage * messagesPerUser * 100; // 100 users
    const monthlyCost = (monthlyTokens / 1_000_000) * ((3 + 15) / 2); // Average cost

    console.log(`\n📈 Projections:`);
    console.log(`   Cost per user/month (100 msgs): ~$${((monthlyTokens / 100 / 1_000_000) * 9).toFixed(2)}`);
    console.log(`   Cost for 100 users/month: ~$${monthlyCost.toFixed(2)}`);
    console.log(`   Revenue at $39/user (100 users): $3,900`);
    console.log(`   Profit margin: ~${((1 - monthlyCost / 3900) * 100).toFixed(1)}%`);

    console.log('\n✨ Setup complete! You\'re ready to build the AI Math Tutor.');

  } catch (error: any) {
    console.error('❌ Error:', error.message);

    if (error.status === 401) {
      console.log('\n💡 Invalid API key. Please check your ANTHROPIC_API_KEY in .env file');
    } else if (error.status === 429) {
      console.log('\n💡 Rate limit exceeded. Please wait and try again.');
    } else {
      console.log('\n💡 Make sure you have set ANTHROPIC_API_KEY in your .env file');
    }
  }
}

testClaude();
