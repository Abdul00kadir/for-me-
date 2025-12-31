import { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GoalsWidget = () => {
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    target_date: '',
    type: 'weekly',
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await axios.get(`${API}/goals`);
      setGoals(response.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const addGoal = async () => {
    if (!newGoal.title.trim() || !newGoal.target_date) {
      toast.error('Please fill in title and target date');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/goals`, newGoal);
      setNewGoal({ title: '', description: '', target_date: '', type: 'weekly' });
      setDialogOpen(false);
      await fetchGoals();
      toast.success('Goal added!');
    } catch (error) {
      console.error('Error adding goal:', error);
      toast.error('Failed to add goal');
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (id, progress) => {
    try {
      await axios.put(`${API}/goals/${id}`, { progress });
      await fetchGoals();
    } catch (error) {
      console.error('Error updating goal:', error);
      toast.error('Failed to update progress');
    }
  };

  const deleteGoal = async (id) => {
    try {
      await axios.delete(`${API}/goals/${id}`);
      await fetchGoals();
      toast.success('Goal deleted');
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast.error('Failed to delete goal');
    }
  };

  return (
    <div
      data-testid="goals-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          <h3 className="text-2xl font-bold tracking-tight">Goals</h3>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="add-goal-btn" className="rounded-full" size="icon">
              <Plus className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <Input
                data-testid="goal-title-input"
                placeholder="Goal title"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                className="rounded-xl"
              />
              <Textarea
                data-testid="goal-description-input"
                placeholder="Description (optional)"
                value={newGoal.description}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                className="rounded-xl"
              />
              <Input
                data-testid="goal-date-input"
                type="date"
                value={newGoal.target_date}
                onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                className="rounded-xl"
              />
              <Select value={newGoal.type} onValueChange={(value) => setNewGoal({ ...newGoal, type: value })}>
                <SelectTrigger data-testid="goal-type-select" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
              <Button data-testid="save-goal-btn" onClick={addGoal} disabled={loading} className="w-full rounded-full">
                Add Goal
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4 flex-1">
        {goals.map((goal) => (
          <div
            key={goal.id}
            data-testid={`goal-item-${goal.id}`}
            className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h4 className="font-medium text-base">{goal.title}</h4>
                {goal.description && (
                  <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  Target: {new Date(goal.target_date).toLocaleDateString()}
                </p>
              </div>
              <Button
                data-testid={`goal-delete-${goal.id}`}
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteGoal(goal.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <div className="space-y-2">
              <Progress value={goal.progress} className="h-2" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{goal.progress}% complete</span>
                <div className="flex gap-1">
                  {[25, 50, 75, 100].map((value) => (
                    <Button
                      key={value}
                      data-testid={`goal-progress-${goal.id}-${value}`}
                      variant="outline"
                      size="sm"
                      className="h-6 px-2 text-xs rounded-full"
                      onClick={() => updateProgress(goal.id, value)}
                    >
                      {value}%
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
        {goals.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            <p className="text-sm">No goals yet. Set one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoalsWidget;