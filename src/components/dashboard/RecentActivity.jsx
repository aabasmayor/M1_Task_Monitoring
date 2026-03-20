import { format } from 'date-fns';
import { Mail, MessageSquare, CheckCircle, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const eventConfig = {
  task_created: { icon: PlusCircle, label: 'Task Created', color: 'text-primary' },
  task_done: { icon: CheckCircle, label: 'Task Completed', color: 'text-emerald-600' },
};

const typeConfig = {
  email: { icon: Mail, label: 'Email' },
  teams: { icon: MessageSquare, label: 'Teams' },
};

export default function RecentActivity({ logs }) {
  if (logs.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        No notifications sent yet
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.slice(0, 8).map((log) => {
        const event = eventConfig[log.event] || eventConfig.task_created;
        const type = typeConfig[log.type] || typeConfig.email;
        const EventIcon = event.icon;
        const TypeIcon = type.icon;

        return (
          <div key={log.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
            <div className={cn("mt-0.5", event.color)}>
              <EventIcon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{log.task_title}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <TypeIcon className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{type.label} → {log.recipient}</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className={cn(
                "text-xs px-2 py-0.5 rounded-full font-medium",
                log.status === 'sent' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              )}>
                {log.status}
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                {format(new Date(log.created_date), 'MMM d, HH:mm')}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}