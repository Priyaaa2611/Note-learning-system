
export interface Note {
  id: string;
  title: string;
  content: string; // HTML string
  folderId: string;
  tags: string[];
  updatedAt: number;
  createdAt: number;
  isFavorite: boolean;
  safetyStatus?: 'unchecked' | 'safe' | 'flagged';
}

export interface Folder {
  id: string;
  name: string;
  color: string;
}

export interface ToDo {
  id: string;
  noteId?: string;
  text: string;
  completed: boolean;
  dueDate?: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
  completed: boolean;
}

export type ViewMode = 'notes' | 'productivity' | 'settings';

export interface AppState {
  notes: Note[];
  folders: Folder[];
  todos: ToDo[];
  reminders: Reminder[];
  darkMode: boolean;
}
