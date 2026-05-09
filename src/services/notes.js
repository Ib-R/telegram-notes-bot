import db from './database.js';
import ai from './ai.js';
import logger from '../utils/logger.js';

export async function createNote(chatId, content) {
  const { title, summary, tags } = await ai.enhanceNote(content);
  
  const noteId = db.createNote(chatId, title, content, summary, tags);
  logger.info(`Note created: ${noteId} for chat ${chatId}`);
  
  return { id: noteId, title, content, summary, tags };
}

export function listNotes(chatId) {
  return db.getNotesByChatId(chatId);
}

export function getNote(chatId, noteId) {
  return db.getNoteById(noteId, chatId);
}

export function searchNotes(chatId, query) {
  return db.searchNotes(chatId, query);
}

export function deleteNote(chatId, noteId) {
  const deleted = db.deleteNote(noteId, chatId);
  if (deleted) {
    logger.info(`Note deleted: ${noteId} from chat ${chatId}`);
  }
  return deleted;
}

export function getTags(chatId) {
  return db.getAllTags(chatId);
}

export default {
  createNote,
  listNotes,
  getNote,
  searchNotes,
  deleteNote,
  getTags
};