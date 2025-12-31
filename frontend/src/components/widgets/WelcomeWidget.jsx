import { Calendar as CalendarIcon } from 'lucide-react';

const WelcomeWidget = () => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      data-testid="welcome-widget"
      className="bg-card rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-out border border-border h-full flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-2">
        <CalendarIcon className="h-8 w-8 text-primary" />
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">{getGreeting()}</h2>
      </div>
      <p className="text-muted-foreground text-lg mt-2">{today}</p>
      <p className="text-foreground/80 text-base mt-4">
        Welcome to your productivity hub. Let's make today count!
      </p>
    </div>
  );
};

export default WelcomeWidget;