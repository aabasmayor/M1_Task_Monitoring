import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ListTodo, CheckCircle, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import TaskStatusChart from '@/components/dashboard/TaskStatusChart';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list('-created_date'),
  });

  const { data: logs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['notification-logs'],
    queryFn: () => base44.entities.NotificationLog.list('-created_date', 20),
  });

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const overdue = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false;
    return new Date(t.due_date) < new Date();
  }).length;

  if (tasksLoading) {
    return (
      <div className="p-6 md:p-8 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Monitor your project tasks and notifications</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={totalTasks} icon={ListTodo} color="primary" />
        <StatCard label="Completed" value={doneTasks} icon={CheckCircle} color="green" trend={totalTasks > 0 ? `${Math.round((doneTasks / totalTasks) * 100)}% completion rate` : undefined} />
        <StatCard label="In Progress" value={inProgress} icon={Clock} color="orange" />
        <StatCard label="Overdue" value={overdue} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Task Distribution
          </h2>
          <TaskStatusChart tasks={tasks} />
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Recent Notifications
          </h2>
          {logsLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-12" />)}
            </div>
          ) : (
            <RecentActivity logs={logs} />
          )}
        </div>
      </div>
    </div>
  );
}