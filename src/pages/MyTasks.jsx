import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useCurrentUser } from '@/lib/useCurrentUser';
import { format } from 'date-fns';
import { Calendar, CheckCircle2, Clock, AlertCircle, ListTodo } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const statusConfig = {
  backlog:     { label: 'Backlog',      color: 'bg-slate-100 text-slate-600',   icon: ListTodo },
  todo:        { label: 'To Do',        color: 'bg-blue-50 text-blue-700',      icon: ListTodo },
  in_progress: { label: 'In Progress',  color: 'bg-amber-50 text-amber-700',    icon: Clock },
  review:      { label: 'In Review',    color: 'bg-violet-50 text-violet-700',  icon: AlertCircle },
  done:        { label: 'Done',         color: 'bg-emerald-50 text-emerald-700',icon: CheckCircle2 },
};

const priorityColors = {
  low:    'bg-slate-100 text-slate-500',
  medium: 'bg-blue-50 text-blue-600',
  high:   'bg-amber-50 text-amber-700',
  urgent: 'bg-red-50 text-red-700',
};

export default function MyTasks() {
  const { user, loading: userLoading } = useCurrentUser();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['my-tasks', user?.email],
    queryFn: () => base44.entities.Task.filter({ assignee: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  if (userLoading || isLoading) {
    return (
      <div className="p-6 md:p-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        {[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
    );
  }

  const pending = tasks.filter(t => t.status !== 'done');
  const done = tasks.filter(t => t.status === 'done');

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Tasks</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, <span className="font-medium text-foreground">{user?.full_name || user?.email}</span>
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Object.entries(statusConfig).map(([key, cfg]) => {
          const count = tasks.filter(t => t.status === key).length;
          const Icon = cfg.icon;
          return (
            <div key={key} className="bg-card border border-border rounded-xl p-4 text-center">
              <Icon className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-2xl font-bold">{count}</p>
              <p className="text-xs text-muted-foreground">{cfg.label}</p>
            </div>
          );
        })}
      </div>

      {/* Active Tasks */}
      <div>
        <h2 className="font-semibold text-foreground mb-3">Active Tasks ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="text-center py-10 bg-card border border-border rounded-xl">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-muted-foreground">All caught up! No pending tasks.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map(task => {
              const st = statusConfig[task.status] || statusConfig.todo;
              const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';
              return (
                <div key={task.id} className="bg-card border border-border rounded-xl p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap gap-2 mb-2">
                        <Badge variant="secondary" className={cn("text-xs", st.color)}>{st.label}</Badge>
                        <Badge variant="secondary" className={cn("text-xs", priorityColors[task.priority])}>{task.priority}</Badge>
                        {task.project && <Badge variant="outline" className="text-xs">{task.project}</Badge>}
                      </div>
                      <p className="font-semibold text-foreground">{task.title}</p>
                      {task.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>}
                    </div>
                  </div>
                  {task.due_date && (
                    <div className={cn("flex items-center gap-1.5 mt-3 text-xs font-medium", isOverdue ? 'text-red-500' : 'text-muted-foreground')}>
                      <Calendar className="w-3.5 h-3.5" />
                      {isOverdue ? 'Overdue · ' : 'Due '}
                      {format(new Date(task.due_date), 'MMM d, yyyy')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Tasks */}
      {done.length > 0 && (
        <div>
          <h2 className="font-semibold text-foreground mb-3">Completed ({done.length})</h2>
          <div className="space-y-2">
            {done.map(task => (
              <div key={task.id} className="bg-card border border-border rounded-xl p-4 opacity-60">
                <p className="font-medium line-through text-muted-foreground">{task.title}</p>
                {task.project && <p className="text-xs text-muted-foreground mt-1">{task.project}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tasks.length === 0 && (
        <div className="text-center py-16 bg-card border border-border rounded-2xl">
          <ListTodo className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No tasks assigned to you yet.</p>
        </div>
      )}
    </div>
  );
}