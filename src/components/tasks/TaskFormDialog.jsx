import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';

const defaultTask = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  assignee: '',
  assignee_name: '',
  due_date: '',
  project: '',
  notify_email: true,
  notify_teams: true,
};

export default function TaskFormDialog({ open, onClose, task, onSubmit, isSubmitting }) {
  const [form, setForm] = useState(defaultTask);

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    enabled: open,
  });

  useEffect(() => {
    if (task) {
      setForm({ ...defaultTask, ...task });
    } else {
      setForm(defaultTask);
    }
  }, [task, open]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAssigneeChange = (email) => {
    const selectedUser = users.find(u => u.email === email);
    setForm(prev => ({
      ...prev,
      assignee: email,
      assignee_name: selectedUser?.full_name || email,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={form.title} onChange={(e) => handleChange('title', e.target.value)} placeholder="Task title" required />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} onChange={(e) => handleChange('description', e.target.value)} placeholder="Task details..." rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => handleChange('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="backlog">Backlog</SelectItem>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => handleChange('priority', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Assign To</Label>
            <Select value={form.assignee} onValueChange={handleAssigneeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select a team member..." />
              </SelectTrigger>
              <SelectContent>
                {users.map(u => (
                  <SelectItem key={u.id} value={u.email}>
                    {u.full_name ? `${u.full_name} (${u.email})` : u.email}
                  </SelectItem>
                ))}
                <SelectItem value="__manual__">Enter manually...</SelectItem>
              </SelectContent>
            </Select>
            {(form.assignee === '__manual__' || (!users.find(u => u.email === form.assignee) && form.assignee)) && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Input value={form.assignee === '__manual__' ? '' : form.assignee} onChange={(e) => handleChange('assignee', e.target.value)} placeholder="Email" type="email" />
                <Input value={form.assignee_name} onChange={(e) => handleChange('assignee_name', e.target.value)} placeholder="Name" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="project">Project</Label>
              <Input id="project" value={form.project} onChange={(e) => handleChange('project', e.target.value)} placeholder="Project name" />
            </div>
            <div>
              <Label htmlFor="due_date">Due Date</Label>
              <Input id="due_date" type="date" value={form.due_date} onChange={(e) => handleChange('due_date', e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 border-t border-border">
            <div className="flex items-center gap-3">
              <Switch id="notify_email" checked={form.notify_email} onCheckedChange={(v) => handleChange('notify_email', v)} />
              <Label htmlFor="notify_email" className="text-sm">Send Email (Outlook)</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="notify_teams" checked={form.notify_teams} onCheckedChange={(v) => handleChange('notify_teams', v)} />
              <Label htmlFor="notify_teams" className="text-sm">Send Teams Notification</Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onClose(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || !form.title}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {task ? 'Update' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}