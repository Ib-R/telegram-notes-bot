import { describe, it, expect } from 'vitest';

describe('Bot Commands', () => {
  it('should have start command defined', async () => {
    const { setupCommands } = await import('../src/bot/commands.js');
    expect(setupCommands).toBeDefined();
    expect(typeof setupCommands).toBe('function');
  });
});