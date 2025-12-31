import { useState, useEffect } from 'react';
import axios from 'axios';
import { Smile } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MoodWidget = () => {
  const [selectedMood, setSelectedMood] = useState('');
  const [note, setNote] = useState('');
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchTodayMood();
  }, []);

  const fetchTodayMood = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      const todayMood = response.data.find((m) => m.date === today);
      if (todayMood) {
        setSelectedMood(todayMood.mood);
        setNote(todayMood.note || '');
      }
    } catch (error) {
      console.error('Error fetching mood:', error);
    }
  };

  const saveMood = async (mood) => {
    try {
      await axios.post(`${API}/moods`, {
        date: today,
        mood: mood,
        note: note,
      });
      setSelectedMood(mood);
      toast.success('Mood tracked!');
    } catch (error) {
      console.error('Error saving mood:', error);
      toast.error('Failed to save mood');
    }
  };

  const moods = [
    { emoji: '😄', label: 'Great', color: 'hover:bg-green-100 dark:hover:bg-green-900/30' },
    { emoji: '😊', label: 'Good', color: 'hover:bg-blue-100 dark:hover:bg-blue-900/30' },
    { emoji: '😐', label: 'Okay', color: 'hover:bg-yellow-100 dark:hover:bg-yellow-900/30' },
    { emoji: '🙁', label: 'Bad', color: 'hover:bg-orange-100 dark:hover:bg-orange-900/30' },
    { emoji: '😢', label: 'Terrible', color: 'hover:bg-red-100 dark:hover:bg-red-900/30' },
  ];

  return (
    <div
      data-testid="mood-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <div className="flex items-center gap-2 mb-4">
        <Smile className="h-5 w-5 text-primary" />
        <h3 className="text-2xl font-bold tracking-tight">Mood Tracker</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">How are you feeling today?</p>

      <div className="grid grid-cols-5 gap-2">
        {moods.map((mood) => (
          <button
            key={mood.label}
            data-testid={`mood-btn-${mood.label.toLowerCase()}`}
            onClick={() => saveMood(mood.label)}
            className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
              selectedMood === mood.label
                ? 'bg-primary/20 scale-105 shadow-sm'
                : mood.color
            }`}
            title={mood.label}
          >
            <span className="text-3xl">{mood.emoji}</span>
            <span className="text-xs font-medium">{mood.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MoodWidget;