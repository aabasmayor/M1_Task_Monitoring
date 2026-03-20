import { format } from 'date-fns';
import { Calendar, User, MoreVertical, CheckCircle2, Trash2, Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const priorityStyles = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-50 text-blue-700',
  high: 'bg-amber-50 text-amber-700',
  urgent: 'bg-red-50 text-red-700',
};

const statusStyles = {
  backlog: 'bg-slate-100 text-slate-600',
  todo: 'bg-blue-50 text-blue-700',
  in_progress: 'bg-amber-50 text-amber-700',
  review: 'bg-violet-50 text-violet-700',
  done: 'bg-emerald-50 text-emerald-700',
};

const statusLabels = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
};

export default function TaskCard({ task, onEdit, onDelete, onMarkDone }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all duration-200 group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge variant="secondary" className={cn("text-xs font-medium", statusStyles[task.status])}>
              {statusLabels[task.status]}
            </Badge>
            <Badge variant="secondary" className={cn("text-xs font-medium", priorityStyles[task.priority])}>
              {task.priority}
            </Badge>
            {task.project && (
              <Badge variant="outline" className="text-xs">{task.project}</Badge>
            )}
          </div>
          <h3 className={cn(
            "font-semibold text-foreground",
            task.status === 'done' && "line-through text-muted-foreground"
          )}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
          )}
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            {task.assignee_name && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {task.assignee_name}
              </span>
            )}
            {task.due_date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(task.due_date), 'MMM d, yyyy')}
              </span>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Pencil className="w-4 h-4 mr-2" /> Edit
            </DropdownMenuItem>
            {task.status !== 'done' && (
              <DropdownMenuItem onClick={() => onMarkDone(task)}>
                <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Done
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => onDelete(task)} className="text-destructive">
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}