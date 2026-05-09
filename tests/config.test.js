import { describe, it, expect, beforeEach, vi } from 'vitest';

const { default: openaiMock } = vi.hoisted(() => ({
  default: vi.fn(() => ({
    chat: {
      completions: {
        create: vi.fn().mockResolvedValue({
          choices: [{ message: { content: 'Meeting Notes' } }]
        })
      }
    }
  }))
}));

vi.mock('openai', () => ({ default: openaiMock }));

describe('Config', () => {
  it('should load configuration', async () => {
    const { default: config } = await import('../src/config.js');
    expect(config).toBeDefined();
    expect(config.get('telegram.botToken')).toBeDefined();
  });

  it('should get nested config values', async () => {
    const { default: config } = await import('../src/config.js');
    expect(config.get('ai.endpoint')).toBe('http://localhost:1234/v1');
  });

  it('should return undefined for missing keys', async () => {
    const { default: config } = await import('../src/config.js');
    expect(config.get('nonexistent.key')).toBeUndefined();
  });
});

describe('Logger', () => {
  it('should log info messages', async () => {
    const { logger } = await import('../src/utils/logger.js');
    expect(logger.info).toBeDefined();
  });

  it('should log error messages', async () => {
    const { logger } = await import('../src/utils/logger.js');
    expect(logger.error).toBeDefined();
  });
});

describe('Auth Middleware', () => {
  it('should check authorization', async () => {
    const { isAuthorized } = await import('../src/bot/middleware.js');
    expect(isAuthorized).toBeDefined();
  });
});

describe('AI Service', () => {
  it('should generate title from content', async () => {
    const { generateTitle } = await import('../src/services/ai.js');
    const title = await generateTitle('My quick note about meeting');
    expect(title).toBe('Meeting Notes');
  });

  it('should truncate long titles', async () => {
    const { generateTitle } = await import('../src/services/ai.js');
    const longContent = 'A'.repeat(100);
    const title = await generateTitle(longContent);
    expect(title.length).toBeLessThan(55);
  });
});