import { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Save } from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const JournalWidget = () => {
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchTodayJournal();
  }, []);

  const fetchTodayJournal = async () => {
    try {
      const response = await axios.get(`${API}/journal/${today}`);
      setContent(response.data.content || '');
      setMood(response.data.mood || '');
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error('Error fetching journal:', error);
      }
    }
  };

  const saveJournal = async () => {
    if (!content.trim()) {
      toast.error('Please write something first');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/journal`, {
        date: today,
        content: content,
        mood: mood,
      });
      toast.success('Journal saved!');
    } catch (error) {
      console.error('Error saving journal:', error);
      toast.error('Failed to save journal');
    } finally {
      setLoading(false);
    }
  };

  const moods = [
    { emoji: '😊', label: 'Happy' },
    { emoji: '😌', label: 'Calm' },
    { emoji: '😔', label: 'Sad' },
    { emoji: '😤', label: 'Frustrated' },
    { emoji: '🤩', label: 'Excited' },
    { emoji: '😴', label: 'Tired' },
  ];

  return (
    <div
      data-testid="journal-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h3 className="text-2xl font-bold tracking-tight">Daily Journal</h3>
        </div>
        <Button
          data-testid="save-journal-btn"
          onClick={saveJournal}
          disabled={loading}
          className="rounded-full"
          size="sm"
        >
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
      </div>

      <div className="mb-4">
        <label className="text-sm text-muted-foreground mb-2 block">How are you feeling?</label>
        <div className="flex gap-2 flex-wrap">
          {moods.map((m) => (
            <button
              key={m.label}
              data-testid={`mood-${m.label.toLowerCase()}`}
              onClick={() => setMood(m.label)}
              className={`text-2xl p-2 rounded-xl transition-all hover:scale-110 ${
                mood === m.label ? 'bg-primary/20 scale-110' : 'hover:bg-muted/50'
              }`}
              title={m.label}
            >
              {m.emoji}
            </button>
          ))}
        </div>
      </div>

      <Textarea
        data-testid="journal-input"
        placeholder="Write about your day..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="flex-1 rounded-xl bg-muted/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 min-h-[150px] resize-none"
      />
    </div>
  );
};

export default JournalWidget;