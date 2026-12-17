import Groq from 'groq-sdk';
import { Product } from '../models/Product';

class AiService {
  private getClient(): Groq {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      throw new Error('GROQ_API_KEY not configured');
    }
    return new Groq({ apiKey });
  }

  async getRecommendation(userQuery: string): Promise<string> {
    try {
      const client = this.getClient();
      const lowerQuery = userQuery.toLowerCase();
      let productContext = '';

      if (
        lowerQuery.includes('recommend') ||
        lowerQuery.includes('suggest') ||
        lowerQuery.includes('best') ||
        lowerQuery.includes('buy') ||
        lowerQuery.includes('show') ||
        lowerQuery.includes('find')
      ) {
        const products = await Product.find({ isActive: true })
          .select('name price category')
          .limit(8);
        if (products.length > 0) {
          productContext = `\nAvailable products:\n${products.map(p => `- ${p.name} (₹${p.price})`).join('\n')}\n`;
        }
      }

      const completion = await client.chat.completions.create({
        model: 'qwen/qwen3.8-27b',
        messages: [
          {
            role: 'system',
            content: `You are a helpful shopping assistant for Impulse, a premium Indian e-commerce store. Be concise (2-3 sentences max), friendly, and helpful. All prices are in INR (₹).${productContext}`,
          },
          { role: 'user', content: userQuery },
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
    } catch (error: any) {
      console.error('[AI] Groq error:', error?.message);
      return 'AI service is temporarily unavailable. Please try again.';
    }
  }
}

export default new AiService();
