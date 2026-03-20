import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Mail, MessageSquare, CheckCircle, PlusCircle, Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const eventConfig = {
  task_created: { icon: PlusCircle, label: 'Task Created', color: 'text-primary' },
  task_done: { icon: CheckCircle, label: 'Task Completed', color: 'text-emerald-600' },
};

const typeConfig = {
  email: { icon: Mail, label: 'Email / Outlook', color: 'bg-blue-50 text-blue-700' },
  teams: { icon: MessageSquare, label: 'Microsoft Teams', color: 'bg-violet-50 text-violet-700' },
};

export default function Notifications() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['notification-logs'],
    queryFn: () => base44.entities.NotificationLog.list('-created_date', 50),
  });

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Bell className="w-6 h-6 text-primary" />
          Notification Log
        </h1>
        <p className="text-muted-foreground text-sm mt-1">History of all sent notifications</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 bg-card border border-border rounded-2xl">
          <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No notifications sent yet</p>
          <p className="text-sm text-muted-foreground mt-1">Create a task to trigger notifications</p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            const event = eventConfig[log.event] || eventConfig.task_created;
            const type = typeConfig[log.type] || typeConfig.email;
            const EventIcon = event.icon;
            const TypeIcon = type.icon;

            return (
              <div key={log.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  log.type === 'email' ? 'bg-blue-50' : 'bg-violet-50'
                )}>
                  <TypeIcon className={cn("w-5 h-5", log.type === 'email' ? 'text-blue-600' : 'text-violet-600')} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground truncate">{log.task_title}</p>
                    <Badge variant="secondary" className={cn("text-xs", type.color)}>
                      {type.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className={cn("flex items-center gap-1", event.color)}>
                      <EventIcon className="w-3 h-3" />
                      {event.label}
                    </span>
                    <span>→ {log.recipient}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <Badge variant="secondary" className={cn(
                    "text-xs",
                    log.status === 'sent' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                  )}>
                    {log.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground mt-1">
                    {format(new Date(log.created_date), 'MMM d, HH:mm')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}