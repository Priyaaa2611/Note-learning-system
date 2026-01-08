
import { AppState, Note, Folder, ToDo, Reminder } from '../types';

const STORAGE_KEY = 'zenith_note_system_v1';

const DEFAULT_STATE: AppState = {
  notes: [
    {
      id: '1',
      title: 'Welcome to Zenith',
      content: '<div>Welcome! This is your first note in your new Zenith workspace. Zenith is designed to help you reach your academic peak with <b>Rich Text</b>, intelligent folders, and AI-powered study tools. Try adding some tasks in the Focus Center!</div>',
      folderId: 'general',
      tags: ['intro', 'zenith'],
      updatedAt: Date.now(),
      createdAt: Date.now(),
      isFavorite: true,
      safetyStatus: 'safe'
    }
  ],
  folders: [
    { id: 'general', name: 'General', color: '#6366f1' },
    { id: 'math', name: 'Mathematics', color: '#ec4899' },
    { id: 'science', name: 'Science', color: '#10b981' }
  ],
  todos: [],
  reminders: [],
  darkMode: false
};

export const saveState = (state: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const loadState = (): AppState => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(data);
    return { ...DEFAULT_STATE, ...parsed };
  } catch (e) {
    return DEFAULT_STATE;
  }
};
