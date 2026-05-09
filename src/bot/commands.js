import notes from '../services/notes.js';
import auth from './middleware.js';

export function setupCommands(bot) {
  bot.command('start', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    return ctx.reply('Welcome to Notes Bot! 📝\n\nUse /help to see available commands.');
  });

  bot.command('help', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    return ctx.reply(`Available commands:

/note <text> - Create a new note
/list - List all your notes
/search <query> - Search notes
/delete <id> - Delete a note by ID
/tags - Show all your tags`);
  });

  bot.command('note', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    
    const content = ctx.message.text.replace(/^\/note\s*/, '').trim();
    if (!content) {
      return ctx.reply('Please provide note content.\nUsage: /note <your note>');
    }
    
    await ctx.reply('Creating note with AI enhancement...');
    
    try {
      const note = await notes.createNote(ctx.from.id, content);
      return ctx.reply(`Note created! ✅

📌 Title: ${note.title}

📝 Content:
${note.content}

💡 Summary:
${note.summary}

🏷️ Tags: ${note.tags || 'None'}

ID: ${note.id}`);
    } catch (error) {
      return ctx.reply(`Error creating note: ${error.message}`);
    }
  });

  bot.command('list', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    
    const userNotes = notes.listNotes(ctx.from.id);
    
    if (userNotes.length === 0) {
      return ctx.reply('You have no notes yet. Use /note to create one!');
    }
    
    const list = userNotes.map(n => 
      `${n.id}. ${n.title}\n   Tags: ${n.tags || 'None'}\n   ${new Date(n.created_at).toLocaleDateString()}`
    ).join('\n\n');
    
    return ctx.reply(`Your notes:\n\n${list}`);
  });

  bot.command('search', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    
    const query = ctx.message.text.replace(/^\/search\s*/, '').trim();
    if (!query) {
      return ctx.reply('Please provide a search query.\nUsage: /search <query>');
    }
    
    const results = notes.searchNotes(ctx.from.id, query);
    
    if (results.length === 0) {
      return ctx.reply('No notes found matching your query.');
    }
    
    const list = results.map(n => 
      `${n.id}. ${n.title}\n   ${n.content.substring(0, 100)}...`
    ).join('\n\n');
    
    return ctx.reply(`Found ${results.length} note(s):\n\n${list}`);
  });

  bot.command('delete', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    
    const id = ctx.message.text.replace(/^\/delete\s*/, '').trim();
    if (!id) {
      return ctx.reply('Please provide a note ID.\nUsage: /delete <id>');
    }
    
    const deleted = notes.deleteNote(ctx.from.id, parseInt(id));
    
    if (deleted) {
      return ctx.reply(`Note ${id} deleted! ✅`);
    }
    return ctx.reply('Note not found or already deleted.');
  });

  bot.command('tags', async (ctx) => {
    if (!auth.isAuthorized(ctx.from.id)) {
      return ctx.reply('You are not authorized to use this bot.');
    }
    
    const tags = notes.getTags(ctx.from.id);
    
    if (tags.length === 0) {
      return ctx.reply('No tags yet. Create some notes first!');
    }
    
    return ctx.reply(`Your tags:\n\n${tags.join(', ')}`);
  });
}

export default { setupCommands };