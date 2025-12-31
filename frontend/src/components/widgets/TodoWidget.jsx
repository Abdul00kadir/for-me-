import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Check, Trash2, Flag } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ScrollArea } from '../ui/scroll-area';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TodoWidget = () => {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await axios.get(`${API}/todos`);
      setTodos(response.data);
    } catch (error) {
      console.error('Error fetching todos:', error);
    }
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    setLoading(true);
    try {
      await axios.post(`${API}/todos`, {
        text: newTodo,
        priority: priority,
      });
      setNewTodo('');
      setPriority('medium');
      await fetchTodos();
      toast.success('Task added successfully!');
    } catch (error) {
      console.error('Error adding todo:', error);
      toast.error('Failed to add task');
    } finally {
      setLoading(false);
    }
  };

  const toggleTodo = async (id, completed) => {
    try {
      await axios.put(`${API}/todos/${id}`, { completed: !completed });
      await fetchTodos();
    } catch (error) {
      console.error('Error updating todo:', error);
      toast.error('Failed to update task');
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API}/todos/${id}`);
      await fetchTodos();
      toast.success('Task deleted');
    } catch (error) {
      console.error('Error deleting todo:', error);
      toast.error('Failed to delete task');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-accent';
      case 'low':
        return 'text-muted-foreground';
      default:
        return 'text-primary';
    }
  };

  return (
    <div
      data-testid="todo-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <h3 className="text-2xl font-bold mb-4 tracking-tight">Tasks</h3>

      <div className="flex gap-2 mb-4">
        <Input
          data-testid="todo-input"
          placeholder="Add a new task..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTodo()}
          className="flex-1 rounded-xl bg-muted/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger data-testid="priority-select" className="w-24 rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Button
          data-testid="add-todo-btn"
          onClick={addTodo}
          disabled={loading}
          className="rounded-full"
          size="icon"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-2">
          {todos.map((todo) => (
            <div
              key={todo.id}
              data-testid={`todo-item-${todo.id}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group"
            >
              <Button
                data-testid={`todo-check-${todo.id}`}
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full"
                onClick={() => toggleTodo(todo.id, todo.completed)}
              >
                <div
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    todo.completed ? 'bg-primary border-primary' : 'border-muted-foreground'
                  }`}
                >
                  {todo.completed && <Check className="h-3 w-3 text-white" />}
                </div>
              </Button>
              <Flag className={`h-4 w-4 ${getPriorityColor(todo.priority)}`} />
              <span
                className={`flex-1 text-sm ${
                  todo.completed ? 'line-through text-muted-foreground' : ''
                }`}
              >
                {todo.text}
              </span>
              <Button
                data-testid={`todo-delete-${todo.id}`}
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteTodo(todo.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          {todos.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              <p>No tasks yet. Add one to get started!</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default TodoWidget;