import config from '../config.js';

export function isAuthorized(chatId) {
  const allowedChatIds = config.get('auth.allowedChatIds') || [];
  return allowedChatIds.includes(String(chatId));
}

export function authMiddleware(ctx, next) {
  const chatId = ctx.from?.id;
  
  if (!chatId) {
    return ctx.reply('Unable to identify your chat ID.');
  }
  
  if (!isAuthorized(chatId)) {
    return ctx.reply('You are not authorized to use this bot.');
  }
  
  return next();
}

export function errorMiddleware(err, ctx) {
  if (err.message.includes('Network request') || err.message.includes('HttpError')) {
    console.error('Network error:', err.message);
    return ctx.reply('Network error. Please try again later.');
  }
  console.error('Bot error:', err);
  return ctx.reply('An error occurred. Please try again.');
}

export default {
  isAuthorized,
  authMiddleware,
  errorMiddleware
};