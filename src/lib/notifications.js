import { base44 } from '@/api/base44Client';

export async function sendTaskNotifications(task, event) {
  const notifications = [];

  // Send email notification
  if (task.notify_email !== false && task.assignee) {
    try {
      const subject = event === 'task_created'
        ? `📋 New Task Assigned: ${task.title}`
        : `✅ Task Completed: ${task.title}`;

      const body = event === 'task_created'
        ? `<h2>New Task Assigned to You</h2>
           <p><strong>Task:</strong> ${task.title}</p>
           <p><strong>Project:</strong> ${task.project || 'N/A'}</p>
           <p><strong>Priority:</strong> ${task.priority || 'medium'}</p>
           <p><strong>Due Date:</strong> ${task.due_date || 'Not set'}</p>
           <p><strong>Description:</strong> ${task.description || 'No description'}</p>`
        : `<h2>Task Completed</h2>
           <p><strong>Task:</strong> ${task.title}</p>
           <p><strong>Project:</strong> ${task.project || 'N/A'}</p>
           <p>This task has been marked as done.</p>`;

      await base44.integrations.Core.SendEmail({
        to: task.assignee,
        subject,
        body
      });

      notifications.push({
        task_id: String(task.id),
        task_title: task.title,
        type: 'email',
        event,
        recipient: task.assignee,
        status: 'sent'
      });
    } catch (err) {
      notifications.push({
        task_id: String(task.id),
        task_title: task.title,
        type: 'email',
        event,
        recipient: task.assignee,
        status: 'failed'
      });
    }
  }

  // Send Teams notification (via email - Teams channels have email addresses)
  if (task.notify_teams !== false && task.assignee) {
    try {
      const teamsSubject = event === 'task_created'
        ? `📋 New Task: ${task.title}`
        : `✅ Task Done: ${task.title}`;

      const teamsBody = event === 'task_created'
        ? `<b>New Task Created</b><br/>
           <b>Task:</b> ${task.title}<br/>
           <b>Assignee:</b> ${task.assignee_name || task.assignee}<br/>
           <b>Priority:</b> ${(task.priority || 'medium').toUpperCase()}<br/>
           <b>Project:</b> ${task.project || 'N/A'}<br/>
           <b>Due:</b> ${task.due_date || 'Not set'}`
        : `<b>Task Completed</b><br/>
           <b>Task:</b> ${task.title}<br/>
           <b>Completed by:</b> ${task.assignee_name || task.assignee}<br/>
           <b>Project:</b> ${task.project || 'N/A'}`;

      await base44.integrations.Core.SendEmail({
        from_name: 'Task Monitor - Teams',
        to: task.assignee,
        subject: teamsSubject,
        body: teamsBody
      });

      notifications.push({
        task_id: String(task.id),
        task_title: task.title,
        type: 'teams',
        event,
        recipient: task.assignee,
        status: 'sent'
      });
    } catch (err) {
      notifications.push({
        task_id: String(task.id),
        task_title: task.title,
        type: 'teams',
        event,
        recipient: task.assignee,
        status: 'failed'
      });
    }
  }

  // Log notifications
  if (notifications.length > 0) {
    await base44.entities.NotificationLog.bulkCreate(notifications);
  }

  return notifications;
}