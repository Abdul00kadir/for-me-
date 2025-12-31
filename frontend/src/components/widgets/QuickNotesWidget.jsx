import { useState, useEffect } from 'react';
import axios from 'axios';
import { StickyNote, Plus, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const QuickNotesWidget = () => {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await axios.get(`${API}/notes`);
      setNotes(response.data.filter((note) => note.type === 'quick'));
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const addNote = async () => {
    if (!newNote.trim()) return;
    setLoading(true);
    try {
      await axios.post(`${API}/notes`, { text: newNote, type: 'quick' });
      setNewNote('');
      setShowInput(false);
      await fetchNotes();
      toast.success('Note added!');
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Failed to add note');
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (id) => {
    try {
      await axios.delete(`${API}/notes/${id}`);
      await fetchNotes();
      toast.success('Note deleted');
    } catch (error) {
      console.error('Error deleting note:', error);
      toast.error('Failed to delete note');
    }
  };

  const colors = [
    'bg-yellow-100 dark:bg-yellow-900/30',
    'bg-green-100 dark:bg-green-900/30',
    'bg-blue-100 dark:bg-blue-900/30',
    'bg-pink-100 dark:bg-pink-900/30',
    'bg-purple-100 dark:bg-purple-900/30',
  ];

  return (
    <div
      data-testid="quick-notes-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold tracking-tight">Quick Notes</h3>
        <Button
          data-testid="add-note-btn"
          variant="ghost"
          size="icon"
          onClick={() => setShowInput(!showInput)}
          className="rounded-full"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      <AnimatePresence>
        {showInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4"
          >
            <Textarea
              data-testid="note-input"
              placeholder="Write a quick note..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="rounded-xl bg-muted/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 min-h-[80px]"
            />
            <div className="flex gap-2 mt-2">
              <Button data-testid="save-note-btn" onClick={addNote} disabled={loading} size="sm" className="rounded-full">
                Save
              </Button>
              <Button
                data-testid="cancel-note-btn"
                variant="ghost"
                onClick={() => {
                  setShowInput(false);
                  setNewNote('');
                }}
                size="sm"
                className="rounded-full"
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
        <AnimatePresence>
          {notes.map((note, index) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              data-testid={`note-item-${note.id}`}
              className={`${colors[index % colors.length]} p-4 rounded-xl relative group min-h-[100px] flex flex-col shadow-sm`}
            >
              <Button
                data-testid={`note-delete-${note.id}`}
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-background/50"
                onClick={() => deleteNote(note.id)}
              >
                <X className="h-3 w-3" />
              </Button>
              <StickyNote className="h-4 w-4 mb-2 opacity-50" />
              <p className="text-sm text-foreground/90 break-words">{note.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {notes.length === 0 && !showInput && (
        <div className="text-center text-muted-foreground py-8">
          <p className="text-sm">No quick notes. Click + to add one!</p>
        </div>
      )}
    </div>
  );
};

export default QuickNotesWidget;