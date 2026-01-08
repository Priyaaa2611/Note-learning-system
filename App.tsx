
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  BookOpen, 
  CheckSquare, 
  Settings, 
  Plus, 
  Search, 
  Moon, 
  Sun, 
  Folder as FolderIcon, 
  Tag as TagIcon, 
  Star, 
  Trash2, 
  Clock, 
  Sparkles,
  ChevronRight,
  Menu,
  X,
  Save,
  MoreVertical,
  BrainCircuit,
  ShieldCheck,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { Note, Folder, ToDo, Reminder, ViewMode, AppState } from './types';
import { loadState, saveState } from './services/storage';
import { summarizeNote, generateQuiz, checkContentSafety } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(loadState());
  const [activeView, setActiveView] = useState<ViewMode>('notes');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(state.notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFolderId, setActiveFolderId] = useState<string | 'all'>('all');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  // Sync with localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Dark Mode
  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
      document.body.className = 'bg-slate-950 text-slate-100 transition-colors duration-300';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.className = 'bg-slate-50 text-slate-900 transition-colors duration-300';
    }
  }, [state.darkMode]);

  const toggleDarkMode = () => {
    setState(prev => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const activeNote = useMemo(() => 
    state.notes.find(n => n.id === selectedNoteId) || null
  , [state.notes, selectedNoteId]);

  const filteredNotes = useMemo(() => {
    let notes = state.notes;
    if (activeFolderId !== 'all') {
      notes = notes.filter(n => n.folderId === activeFolderId);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      notes = notes.filter(n => 
        n.title.toLowerCase().includes(q) || 
        n.content.toLowerCase().includes(q) ||
        n.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return notes.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [state.notes, activeFolderId, searchQuery]);

  // Actions
  const createNote = () => {
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Untitled Note',
      content: '<div>Start writing here...</div>',
      folderId: activeFolderId === 'all' ? 'general' : activeFolderId,
      tags: [],
      updatedAt: Date.now(),
      createdAt: Date.now(),
      isFavorite: false,
      safetyStatus: 'unchecked'
    };
    setState(prev => ({ ...prev, notes: [newNote, ...prev.notes] }));
    setSelectedNoteId(newNote.id);
    setActiveView('notes');
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n)
    }));
  };

  const deleteNote = (id: string) => {
    if (confirm('Delete this note?')) {
      setState(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== id) }));
      if (selectedNoteId === id) setSelectedNoteId(null);
    }
  };

  const createToDo = (text: string, noteId?: string) => {
    const newTodo: ToDo = {
      id: Math.random().toString(36).substr(2, 9),
      text,
      completed: false,
      noteId
    };
    setState(prev => ({ ...prev, todos: [...prev.todos, newTodo] }));
  };

  const toggleToDo = (id: string) => {
    setState(prev => ({
      ...prev,
      todos: prev.todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
  };

  // AI Helpers with Moderation
  const handleAiAction = async (type: 'summarize' | 'quiz') => {
    if (!activeNote) return;
    setAiLoading(true);
    setAiResponse(null);

    try {
      // Step 1: Content Moderation
      const safety = await checkContentSafety(activeNote.content);
      updateNote(activeNote.id, { safetyStatus: safety });

      if (safety === 'flagged') {
        setAiResponse("⚠️ This content was flagged as potentially inappropriate for an educational setting. Zenith AI cannot process restricted content.");
        setAiLoading(false);
        return;
      }

      // Step 2: Proceed with AI Action
      const res = type === 'summarize' 
        ? await summarizeNote(activeNote.content)
        : await generateQuiz(activeNote.content);
      setAiResponse(res);
    } catch (e) {
      setAiResponse("Something went wrong with the AI service.");
    } finally {
      setAiLoading(false);
    }
  };

  const progressPercentage = useMemo(() => {
    if (state.todos.length === 0) return 0;
    const completed = state.todos.filter(t => t.completed).length;
    return Math.round((completed / state.todos.length) * 100);
  }, [state.todos]);

  return (
    <div className={`flex h-screen overflow-hidden ${state.darkMode ? 'dark text-white' : 'text-slate-800'}`}>
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-md"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 transform bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-8">
            <h1 className="text-2xl font-serif font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              Zenith
            </h1>
          </div>

          <nav className="flex-1 px-6 space-y-1.5 overflow-y-auto no-scrollbar">
            <button 
              onClick={() => setActiveView('notes')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'notes' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500'}`}
            >
              <BookOpen className="w-5 h-5" />
              Learning Library
            </button>
            <button 
              onClick={() => setActiveView('productivity')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'productivity' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500'}`}
            >
              <CheckSquare className="w-5 h-5" />
              Focus Center
            </button>
            
            <div className="pt-8">
              <p className="px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-3">Folders</p>
              <div className="space-y-1">
                <button 
                  onClick={() => { setActiveFolderId('all'); setActiveView('notes'); }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all ${activeFolderId === 'all' ? 'text-indigo-600 dark:text-indigo-400 font-medium bg-slate-50 dark:bg-slate-800/40' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  <FolderIcon className="w-4 h-4 opacity-70" />
                  All Subjects
                </button>
                {state.folders.map(f => (
                  <button 
                    key={f.id}
                    onClick={() => { setActiveFolderId(f.id); setActiveView('notes'); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all ${activeFolderId === f.id ? 'text-indigo-600 dark:text-indigo-400 font-medium bg-slate-50 dark:bg-slate-800/40' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    <span className="w-2 h-2 rounded-full ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900" style={{ backgroundColor: f.color, ringColor: f.color }}></span>
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-8">
               <p className="px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-3">Goal Progress</p>
               <div className="px-4 py-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="text-xs flex justify-between mb-2">
                    <span className="font-medium">Completion</span>
                    <span className="font-bold">{progressPercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-indigo-500 h-full transition-all duration-700" style={{ width: `${progressPercentage}%` }}></div>
                  </div>
               </div>
            </div>
          </nav>

          <div className="p-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <button 
              onClick={toggleDarkMode}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group"
            >
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{state.darkMode ? 'Dark Appearance' : 'Light Appearance'}</span>
              {state.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-8 border-b border-slate-100 dark:border-slate-900 shrink-0">
          <div className="flex items-center gap-6">
            <button className="md:hidden p-2 -ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <div className="relative group">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search resources..."
                className="bg-slate-50 dark:bg-slate-900/50 border border-transparent focus:border-indigo-500/30 rounded-2xl py-2.5 pl-11 pr-5 text-sm focus:ring-4 ring-indigo-500/10 w-48 md:w-80 transition-all outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button 
              onClick={createNote}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>Create Note</span>
            </button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 flex min-h-0">
          
          {activeView === 'notes' ? (
            <>
              {/* Note List Sub-sidebar */}
              <div className="hidden sm:flex w-80 border-r border-slate-100 dark:border-slate-900 flex-col shrink-0 overflow-hidden bg-slate-50/20 dark:bg-slate-900/10">
                <div className="p-6 border-b border-slate-100 dark:border-slate-900">
                   <h2 className="text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase">
                     Recent Activity
                   </h2>
                </div>
                <div className="flex-1 overflow-y-auto no-scrollbar py-2">
                  {filteredNotes.length > 0 ? (
                    filteredNotes.map(note => (
                      <button
                        key={note.id}
                        onClick={() => setSelectedNoteId(note.id)}
                        className={`w-full text-left px-6 py-5 border-b border-slate-50 dark:border-slate-900 transition-all hover:bg-white dark:hover:bg-slate-900/60 relative group ${selectedNoteId === note.id ? 'bg-white dark:bg-slate-900 shadow-sm z-10' : ''}`}
                      >
                        {selectedNoteId === note.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r-full" />}
                        <div className="flex justify-between items-start mb-2">
                          <h3 className={`font-bold text-sm truncate pr-4 ${selectedNoteId === note.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                            {note.title || 'Untitled'}
                          </h3>
                          {note.isFavorite && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">
                          {note.content.replace(/<[^>]*>?/gm, '')}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          {note.safetyStatus === 'flagged' && (
                             <span className="flex items-center gap-1 text-[9px] font-bold text-red-500 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded uppercase">Moderated</span>
                          )}
                          {note.tags.slice(0, 2).map(t => (
                            <span key={t} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">#{t}</span>
                          ))}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-12 text-center text-slate-300 dark:text-slate-700">
                      <BookOpen className="w-10 h-10 mx-auto mb-4 opacity-20" />
                      <p className="text-sm font-medium">Empty Library</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Editor Area */}
              <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950 relative">
                {activeNote ? (
                  <>
                    {/* Editor Header / Toolbar */}
                    <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between bg-white dark:bg-slate-950 z-10 shadow-sm shadow-slate-200/50 dark:shadow-none">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
                          <button onClick={() => document.execCommand('bold', false)} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-slate-600 dark:text-slate-400"><span className="font-bold w-4 block text-center text-sm">B</span></button>
                          <button onClick={() => document.execCommand('italic', false)} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-slate-600 dark:text-slate-400"><span className="italic w-4 block text-center text-sm">I</span></button>
                          <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-1"></div>
                          <button onClick={() => document.execCommand('insertUnorderedList', false)} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-slate-600 dark:text-slate-400"><span className="w-4 block text-center text-sm">•</span></button>
                        </div>

                        <div className="hidden lg:flex items-center gap-3">
                           <button 
                            onClick={() => handleAiAction('summarize')}
                            disabled={aiLoading}
                            className="group flex items-center gap-2 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 px-4 py-2 bg-indigo-50/50 dark:bg-indigo-900/30 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all disabled:opacity-50 border border-indigo-100/50 dark:border-indigo-800/50"
                           >
                             <Sparkles className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                             SUMMARIZE
                           </button>
                           <button 
                            onClick={() => handleAiAction('quiz')}
                            disabled={aiLoading}
                            className="group flex items-center gap-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 px-4 py-2 bg-emerald-50/50 dark:bg-emerald-900/30 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all disabled:opacity-50 border border-emerald-100/50 dark:border-emerald-800/50"
                           >
                             <BrainCircuit className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                             QUIZ ME
                           </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {activeNote.safetyStatus === 'safe' && <ShieldCheck className="w-5 h-5 text-emerald-500 opacity-60" title="Safe for AI processing" />}
                        {activeNote.safetyStatus === 'flagged' && <ShieldAlert className="w-5 h-5 text-red-500" title="Flagged content" />}
                        
                        <div className="w-px h-5 bg-slate-100 dark:bg-slate-800 mx-2"></div>

                        <button 
                          onClick={() => updateNote(activeNote.id, { isFavorite: !activeNote.isFavorite })}
                          className={`p-2 rounded-xl transition-all ${activeNote.isFavorite ? 'text-amber-400 bg-amber-50 dark:bg-amber-900/20' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                        >
                          <Star className={`w-5 h-5 ${activeNote.isFavorite ? 'fill-current' : ''}`} />
                        </button>
                        <button onClick={() => deleteNote(activeNote.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-10 md:px-20 py-12 relative no-scrollbar">
                      {/* AI Loading State */}
                      {aiLoading && (
                        <div className="absolute inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center">
                           <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-6" />
                           <div className="space-y-1 text-center">
                              <p className="text-lg font-serif font-bold text-slate-900 dark:text-white">Analyzing Note Content</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">Moderating and generating insights...</p>
                           </div>
                        </div>
                      )}

                      {aiResponse && (
                        <div className="mb-12 p-8 rounded-[2rem] bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100/50 dark:border-indigo-800/50 relative animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
                          <button onClick={() => setAiResponse(null)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-white/50 rounded-full transition-all"><X className="w-4 h-4" /></button>
                          <div className="flex items-center gap-3 mb-6">
                             <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-600/20">
                                <Sparkles className="w-4 h-4 text-white" />
                             </div>
                             <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">AI Study Insight</span>
                          </div>
                          <div className="prose prose-slate dark:prose-invert max-w-none prose-sm md:prose-base leading-relaxed text-slate-700 dark:text-slate-300">
                            {aiResponse}
                          </div>
                        </div>
                      )}

                      {/* Title & Tags Input */}
                      <div className="max-w-4xl mx-auto">
                        <input 
                          className="w-full text-5xl font-serif font-bold bg-transparent border-none outline-none mb-8 placeholder:text-slate-200 dark:placeholder:text-slate-800 text-slate-900 dark:text-white"
                          placeholder="Project Title..."
                          value={activeNote.title}
                          onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                        />
                        
                        <div className="flex flex-wrap gap-3 mb-12">
                           {activeNote.tags.map(t => (
                             <span key={t} className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider group hover:border-indigo-200 transition-all">
                               {t}
                               <button onClick={() => updateNote(activeNote.id, { tags: activeNote.tags.filter(tag => tag !== t) })}>
                                 <X className="w-3 h-3 hover:text-red-500 transition-colors" />
                               </button>
                             </span>
                           ))}
                           <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50/30 dark:bg-indigo-900/10 border border-dashed border-indigo-200 dark:border-indigo-800 text-indigo-600/60 text-xs">
                             <TagIcon className="w-3 h-3" />
                             <input 
                              placeholder="New tag..."
                              className="bg-transparent border-none outline-none w-24 text-xs font-bold placeholder:text-indigo-300"
                              onBlur={(e) => {
                                const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                                if (tags.length > 0) {
                                  updateNote(activeNote.id, { tags: [...new Set([...activeNote.tags, ...tags])] });
                                  e.target.value = '';
                                }
                              }}
                             />
                           </div>
                        </div>

                        {/* Main Editor */}
                        <div 
                          className="rich-editor min-h-[600px] outline-none text-xl leading-[1.8] text-slate-800 dark:text-slate-300 font-normal"
                          contentEditable
                          dangerouslySetInnerHTML={{ __html: activeNote.content }}
                          onBlur={(e) => updateNote(activeNote.id, { content: e.currentTarget.innerHTML })}
                          data-placeholder="Start your academic deep-dive..."
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-20 text-center bg-slate-50/10 dark:bg-slate-900/10">
                    <div className="relative mb-10">
                      <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-10 animate-pulse"></div>
                      <div className="relative w-24 h-24 rounded-3xl bg-white dark:bg-slate-900 flex items-center justify-center border border-slate-100 dark:border-slate-800 shadow-2xl">
                        <BookOpen className="w-10 h-10 text-indigo-500" />
                      </div>
                    </div>
                    <h2 className="text-3xl font-serif font-bold text-slate-900 dark:text-white mb-4">Your Knowledge Hub</h2>
                    <p className="max-w-md text-slate-500 dark:text-slate-400 mb-10 text-lg leading-relaxed">Organize your studies, capture complex ideas, and let AI help you master the material.</p>
                    <button onClick={createNote} className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-10 py-4 rounded-2xl font-bold shadow-xl shadow-slate-900/10 hover:-translate-y-1 transition-all active:scale-95">
                      Draft a New Note
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Productivity View - Refined for "Moderate" look */
            <div className="flex-1 overflow-y-auto p-12 lg:p-20 max-w-6xl mx-auto w-full no-scrollbar">
              <div className="mb-16">
                 <h1 className="text-5xl font-serif font-bold mb-4 tracking-tight">Focus Center</h1>
                 <p className="text-xl text-slate-500 dark:text-slate-400 font-medium">Coordinate your tasks and track your learning trajectory.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-7 space-y-12">
                  <section>
                    <div className="flex items-center justify-between mb-8">
                      <h2 className="text-xl font-bold flex items-center gap-3">
                        <div className="bg-indigo-100 dark:bg-indigo-900/40 p-2 rounded-lg text-indigo-600 dark:text-indigo-400">
                          <CheckSquare className="w-5 h-5" />
                        </div>
                        Critical Tasks
                      </h2>
                    </div>
                    
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-900 overflow-hidden relative">
                      <div className="flex gap-3 mb-10">
                        <input 
                          type="text" 
                          placeholder="Add a study goal..."
                          className="flex-1 bg-slate-50 dark:bg-slate-950/50 border border-transparent focus:border-indigo-500/30 rounded-2xl py-4 px-6 outline-none transition-all"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              createToDo((e.target as HTMLInputElement).value);
                              (e.target as HTMLInputElement).value = '';
                            }
                          }}
                        />
                        <button className="bg-indigo-600 text-white w-14 h-14 rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
                          <Plus className="w-7 h-7" />
                        </button>
                      </div>

                      <div className="space-y-4">
                        {state.todos.length > 0 ? state.todos.map(todo => (
                          <div key={todo.id} className="group flex items-center gap-5 p-5 rounded-3xl bg-slate-50/50 dark:bg-slate-800/20 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all">
                            <button 
                              onClick={() => toggleToDo(todo.id)}
                              className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all ${todo.completed ? 'bg-indigo-500 border-indigo-500' : 'border-slate-200 dark:border-slate-700 hover:border-indigo-500'}`}
                            >
                              {todo.completed && <CheckSquare className="w-4 h-4 text-white" />}
                            </button>
                            <span className={`flex-1 text-base font-semibold transition-all ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{todo.text}</span>
                            <button 
                              onClick={() => setState(prev => ({ ...prev, todos: prev.todos.filter(t => t.id !== todo.id) }))}
                              className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition-all"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        )) : (
                          <div className="text-center py-16">
                            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center mx-auto mb-6">
                              <CheckSquare className="w-8 h-8 text-slate-200" />
                            </div>
                            <p className="text-slate-400 font-medium">All clear. Enjoy your progress!</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                </div>

                <div className="lg:col-span-5 space-y-12">
                  <section>
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
                       <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                        <Sparkles className="w-5 h-5" />
                       </div>
                       Mastery Metrics
                    </h2>
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-sm border border-slate-100 dark:border-slate-900 text-center group">
                       <div className="relative inline-block mb-8">
                          <svg className="w-48 h-48 transform -rotate-90">
                            <circle cx="96" cy="96" r="86" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-50 dark:text-slate-800" />
                            <circle cx="96" cy="96" r="86" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="540.35" strokeDashoffset={540.35 - (540.35 * progressPercentage / 100)} className="text-indigo-600 transition-all duration-1000 ease-out drop-shadow-[0_0_8px_rgba(79,70,229,0.3)]" strokeLinecap="round" />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-bold font-serif">{progressPercentage}%</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Complete</span>
                          </div>
                       </div>
                       <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                         {progressPercentage === 100 ? 'Academic Perfection Achieved!' : `You've conquered ${state.todos.filter(t => t.completed).length} milestones today.`}
                       </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
                       <div className="bg-amber-100 dark:bg-amber-900/40 p-2 rounded-lg text-amber-600 dark:text-amber-400">
                        <Clock className="w-5 h-5" />
                       </div>
                       Timeline
                    </h2>
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-sm border border-slate-100 dark:border-slate-900">
                      <div className="space-y-8">
                        <div className="flex gap-5">
                          <div className="w-1.5 h-12 bg-amber-400 rounded-full shrink-0"></div>
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200">Revision Cycle: Neurobiology</p>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Today at 16:00</p>
                          </div>
                        </div>
                        <div className="flex gap-5">
                          <div className="w-1.5 h-12 bg-indigo-500 rounded-full shrink-0"></div>
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200">Project Deadline: Modernism</p>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Friday, 23:59</p>
                          </div>
                        </div>
                      </div>
                      <button className="w-full mt-10 py-4 border border-slate-100 dark:border-slate-800 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">Manage Calendar</button>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Nav - Refined */}
      <footer className="md:hidden fixed bottom-6 left-6 right-6 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-[2rem] flex items-center justify-around z-50 shadow-2xl shadow-indigo-950/20">
        <button onClick={() => setActiveView('notes')} className={`p-4 transition-all rounded-2xl ${activeView === 'notes' ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-400'}`}>
          <BookOpen className="w-6 h-6" />
        </button>
        <button onClick={createNote} className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-4 rounded-2xl -translate-y-8 shadow-2xl transition-transform active:scale-90">
          <Plus className="w-7 h-7" />
        </button>
        <button onClick={() => setActiveView('productivity')} className={`p-4 transition-all rounded-2xl ${activeView === 'productivity' ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-400'}`}>
          <CheckSquare className="w-6 h-6" />
        </button>
      </footer>
    </div>
  );
};

export default App;
