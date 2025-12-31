import { useState, useEffect } from 'react';
import axios from 'axios';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PomodoroWidget = () => {
  const [minutes, setMinutes] = useState(50);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [sessionType, setSessionType] = useState('work');
  const [workDuration, setWorkDuration] = useState(50);
  const [breakDuration, setBreakDuration] = useState(10);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive && (minutes > 0 || seconds > 0)) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            handleSessionComplete();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, minutes, seconds]);

  const handleSessionComplete = async () => {
    setIsActive(false);
    
    if (sessionType === 'work') {
      try {
        await axios.post(`${API}/pomodoro`, {
          task_name: taskName || 'Unnamed task',
          duration: 50,
        });
        toast.success('Pomodoro session completed! Take a break.');
      } catch (error) {
        console.error('Error saving pomodoro:', error);
      }
      setSessionType('break');
      setMinutes(5);
      setSeconds(0);
    } else {
      toast.success('Break complete! Ready for another session?');
      setSessionType('work');
      setMinutes(50);
      setSeconds(0);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    if (sessionType === 'work') {
      setMinutes(50);
    } else {
      setMinutes(5);
    }
    setSeconds(0);
  };

  const formatTime = (mins, secs) => {
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div
      data-testid="pomodoro-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col"
    >
      <div className="flex items-center gap-2 mb-4">
        <Timer className="h-5 w-5 text-accent" />
        <h3 className="text-2xl font-bold tracking-tight">Pomodoro</h3>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="mb-4">
          <span
            className={`text-xs font-medium px-3 py-1 rounded-full ${
              sessionType === 'work'
                ? 'bg-accent/20 text-accent'
                : 'bg-primary/20 text-primary'
            }`}
          >
            {sessionType === 'work' ? 'Focus Time' : 'Break Time'}
          </span>
        </div>

        <div
          data-testid="pomodoro-display"
          className="text-6xl font-bold mb-6 pomodoro-timer"
        >
          {formatTime(minutes, seconds)}
        </div>

        {sessionType === 'work' && !isActive && (
          <Input
            data-testid="task-name-input"
            placeholder="What are you working on?"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            className="mb-4 text-center rounded-xl bg-muted/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        )}

        <div className="flex gap-3">
          <Button
            data-testid="toggle-timer-btn"
            onClick={toggleTimer}
            className="rounded-full"
            size="lg"
          >
            {isActive ? (
              <>
                <Pause className="h-5 w-5 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Start
              </>
            )}
          </Button>
          <Button
            data-testid="reset-timer-btn"
            onClick={resetTimer}
            variant="outline"
            className="rounded-full"
            size="lg"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PomodoroWidget;