import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import TaskCard from '@/components/tasks/TaskCard';
import TaskFormDialog from '@/components/tasks/TaskFormDialog';
import TaskFilters from '@/components/tasks/TaskFilters';
import { sendTaskNotifications } from '@/lib/notifications';
import { Skeleton } from '@/components/ui/skeleton';

export default function Tasks() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filters, setFilters] = useState({ search: '', status: 'all', priority: 'all' });

  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list('-created_date'),
  });

  const filteredTasks = tasks.filter(task => {
    const searchMatch = !filters.search ||
      task.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
      task.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
      task.project?.toLowerCase().includes(filters.search.toLowerCase());
    const statusMatch = filters.status === 'all' || task.status === filters.status;
    const priorityMatch = filters.priority === 'all' || task.priority === filters.priority;
    return searchMatch && statusMatch && priorityMatch;
  });

  const handleCreate = async (formData) => {
    setIsSubmitting(true);
    const created = await base44.entities.Task.create(formData);
    await sendTaskNotifications({ ...formData, id: created.id }, 'task_created');
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.invalidateQueries({ queryKey: ['notification-logs'] });
    setDialogOpen(false);
    setIsSubmitting(false);
    toast.success('Task created & notifications sent');
  };

  const handleUpdate = async (formData) => {
    setIsSubmitting(true);
    const { id, created_date, updated_date, created_by, ...updateData } = formData;
    await base44.entities.Task.update(editingTask.id, updateData);
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    setDialogOpen(false);
    setEditingTask(null);
    setIsSubmitting(false);
    toast.success('Task updated');
  };

  const handleMarkDone = async (task) => {
    await base44.entities.Task.update(task.id, { status: 'done' });
    await sendTaskNotifications({ ...task, status: 'done' }, 'task_done');
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.invalidateQueries({ queryKey: ['notification-logs'] });
    toast.success('Task completed & notifications sent');
  };

  const handleDelete = async (task) => {
    await base44.entities.Task.delete(task.id);
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    toast.success('Task deleted');
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">{tasks.length} total tasks</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      <TaskFilters filters={filters} onChange={setFilters} />

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No tasks found</p>
          <Button variant="outline" className="mt-4" onClick={openCreate}>Create your first task</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onMarkDone={handleMarkDone}
            />
          ))}
        </div>
      )}

      <TaskFormDialog
        open={dialogOpen}
        onClose={setDialogOpen}
        task={editingTask}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}