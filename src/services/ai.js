import OpenAI from 'openai';
import config from '../config.js';
import logger from '../utils/logger.js';

let client = null;

export function initAI() {
  const endpoint = config.get('ai.endpoint');
  const apiKey = config.get('ai.apiKey') || 'dummy-key';
  
  client = new OpenAI({
    baseURL: endpoint,
    apiKey: apiKey
  });
  
  logger.info(`AI client initialized with endpoint: ${endpoint}`);
  return client;
}

export async function enhanceNote(content) {
  if (!client) {
    initAI();
  }

  const model = config.get('ai.model');
  
  const prompt = `Given the following note content, provide a title (max 50 chars), a concise summary (2-3 sentences), and 3-5 tags (comma-separated). Return ONLY plain text in this exact format:
Title: <title>
Summary: <summary>
Tags: <tag1, tag2, tag3>

Note: ${content}`;

  try {
    const response = await client.chat.completions.create({
      model: model,
      messages: [{ role: 'user', content: prompt }]
    });

    logger.info(`AI full response: ${JSON.stringify(response)}`);

    const fullResponse = response.choices[0]?.message?.content?.trim() || '';
    logger.info(`AI response: ${fullResponse}`);

    let title = '';
    let summary = '';
    let tags = '';

    const titleMatch = fullResponse.match(/Title:\s*([^\n]+)/i);
    const summaryMatch = fullResponse.match(/Summary:\s*([^\n]+)/i);
    const tagsMatch = fullResponse.match(/Tags:\s*([^\n]+)/i);

    if (titleMatch) title = titleMatch[1].trim();
    if (summaryMatch) summary = summaryMatch[1].trim();
    if (tagsMatch) tags = tagsMatch[1].trim();

    if (!title) {
      const firstLine = content.split('\n')[0].trim();
      title = firstLine.length <= 50 ? firstLine : firstLine.substring(0, 47) + '...';
    }

    return { title, summary, tags };
  } catch (error) {
    logger.error('AI enhancement failed', error);
    return { title: content.split('\n')[0].trim().substring(0, 47) + '...', summary: '', tags: '' };
  }
}

export async function generateTitle(content) {
  if (!client) {
    initAI();
  }

  const model = config.get('ai.model');
  
  const titlePrompt = `Given the following note content, generate a concise, descriptive title (max 50 characters, plain text only, no JSON, no quotes, don't start with the word "Title") that captures the main topic:

Note: ${content}

Title:`;

  try {
    const response = await client.chat.completions.create({
      model: model,
      messages: [{ role: 'user', content: titlePrompt }],
      max_tokens: 500
    });

    logger.info(`AI full title response: ${JSON.stringify(response)}`);

    const title = response.choices[0]?.message?.content?.trim() || '';
    
    logger.info(`AI title response: ${title}`);
    
    if (title) {
      return title;
    }
  } catch (error) {
    logger.error('AI title generation failed', error);
  }

  const firstLine = content.split('\n')[0].trim();
  if (firstLine.length <= 50) {
    return firstLine;
  }
  return firstLine.substring(0, 47) + '...';
}

export function getClient() {
  return client;
}

export default {
  initAI,
  enhanceNote,
  generateTitle,
  getClient
};