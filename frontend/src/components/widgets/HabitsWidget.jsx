import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Check } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HabitsWidget = () => {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await axios.get(`${API}/habits`);
      setHabits(response.data);
    } catch (error) {
      console.error('Error fetching habits:', error);
    }
  };

  const addHabit = async () => {
    if (!newHabit.trim()) return;
    setLoading(true);
    try {
      await axios.post(`${API}/habits`, { name: newHabit });
      setNewHabit('');
      await fetchHabits();
      toast.success('Habit added!');
    } catch (error) {
      console.error('Error adding habit:', error);
      toast.error('Failed to add habit');
    } finally {
      setLoading(false);
    }
  };

  const toggleHabitToday = async (habit) => {
    const today = new Date().toISOString().split('T')[0];
    const completedDates = habit.completed_dates || [];
    const isCompletedToday = completedDates.includes(today);

    const updatedDates = isCompletedToday
      ? completedDates.filter((date) => date !== today)
      : [...completedDates, today];

    try {
      await axios.put(`${API}/habits/${habit.id}`, { completed_dates: updatedDates });
      await fetchHabits();
      toast.success(isCompletedToday ? 'Habit unmarked' : 'Habit completed!');
    } catch (error) {
      console.error('Error updating habit:', error);
      toast.error('Failed to update habit');
    }
  };

  const deleteHabit = async (id) => {
    try {
      await axios.delete(`${API}/habits/${id}`);
      await fetchHabits();
      toast.success('Habit deleted');
    } catch (error) {
      console.error('Error deleting habit:', error);
      toast.error('Failed to delete habit');
    }
  };

  const isCompletedToday = (habit) => {
    const today = new Date().toISOString().split('T')[0];
    return (habit.completed_dates || []).includes(today);
  };

  const getStreak = (habit) => {
    const dates = (habit.completed_dates || []).sort().reverse();
    if (dates.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    let checkDate = new Date(today);

    for (let i = 0; i < dates.length; i++) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (dates.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (i === 0 && dateStr !== dates[0]) {
        break;
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div
      data-testid="habits-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <h3 className="text-2xl font-bold mb-4 tracking-tight">Habits</h3>

      <div className="flex gap-2 mb-4">
        <Input
          data-testid="habit-input"
          placeholder="Add a habit..."
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addHabit()}
          className="flex-1 rounded-xl bg-muted/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <Button
          data-testid="add-habit-btn"
          onClick={addHabit}
          disabled={loading}
          className="rounded-full"
          size="icon"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      <div className="space-y-2 flex-1">
        {habits.map((habit) => (
          <div
            key={habit.id}
            data-testid={`habit-item-${habit.id}`}
            className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group"
          >
            <Button
              data-testid={`habit-check-${habit.id}`}
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => toggleHabitToday(habit)}
            >
              <div
                className={`h-6 w-6 rounded-full border-2 flex items-center justify-center ${
                  isCompletedToday(habit)
                    ? 'bg-primary border-primary'
                    : 'border-muted-foreground'
                }`}
              >
                {isCompletedToday(habit) && <Check className="h-4 w-4 text-white" />}
              </div>
            </Button>
            <div className="flex-1">
              <span className="text-sm font-medium">{habit.name}</span>
              <div className="text-xs text-muted-foreground">
                {getStreak(habit)} day streak
              </div>
            </div>
            <Button
              data-testid={`habit-delete-${habit.id}`}
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => deleteHabit(habit.id)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
        {habits.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            <p className="text-sm">No habits yet. Start building good habits!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HabitsWidget;