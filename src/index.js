import { Bot } from 'grammy';
import config from './config.js';
import logger from './utils/logger.js';
import db from './services/database.js';
import ai from './services/ai.js';
import { setupCommands } from './bot/commands.js';
import { authMiddleware, errorMiddleware } from './bot/middleware.js';

async function main() {
  const botToken = config.get('telegram.botToken');
  
  if (!botToken) {
    logger.error('Bot token not configured. Please add it to config/default.json');
    process.exit(1);
  }
  
  const bot = new Bot(botToken);
  
  bot.use(authMiddleware);
  
  setupCommands(bot);
  
  bot.catch((err) => {
    const ctx = err.ctx;
    errorMiddleware(err, ctx);
  });
  
  await db.initDatabase();
  ai.initAI();
  
  logger.info('Bot started successfully!');
  
  bot.start();
}

main();