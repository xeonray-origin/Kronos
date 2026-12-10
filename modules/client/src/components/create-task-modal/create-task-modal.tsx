import { useState, type ChangeEvent, type ComponentProps } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from '@/components/base';
import { LabelPicker } from '@/components/label-picker';
import { DatePicker } from '@/components/date-picker';
import {
  CreateTaskValidator,
  type ValidationError,
} from '@/utils/validators/create-task.validator';
import { TASK_PRIORITIES } from '@/types';
import type { CreateTaskModalProps, TaskPriority } from '@/types';

const EMPTY_FORM = { title: '', description: '' };

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

export function CreateTaskModal(props: CreateTaskModalProps) {
  const { open, onClose, task } = props;
  const initialForm = task
    ? { title: task.title, description: task.description ?? '' }
    : EMPTY_FORM;
  const initialLabels = task?.labels ?? [];
  const initialDueDate = task?.dueDate ? parseISO(task.dueDate) : undefined;

  const [form, setForm] = useState(initialForm);
  const [labels, setLabels] = useState<string[]>(initialLabels);
  const [dueDate, setDueDate] = useState<Date | undefined>(initialDueDate);
  const [priority, setPriority] = useState<TaskPriority | undefined>(task?.priority);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [submitError, setSubmitError] = useState<string>();

  const fieldError = (field: ValidationError['field']) =>
    errors.find((error) => error.field === field)?.message;

  const clearFieldError = (field: ValidationError['field']) =>
    setErrors((prev) => prev.filter((error) => error.field !== field));

  const handleChange =
    (field: keyof typeof EMPTY_FORM) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      clearFieldError(field);
    };

  const handleLabelsChange = (next: string[]) => {
    setLabels(next);
    clearFieldError('labels');
  };

  const reset = () => {
    setForm(initialForm);
    setLabels(initialLabels);
    setDueDate(initialDueDate);
    setPriority(task?.priority);
    setErrors([]);
    setSubmitError(undefined);
  };

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (e) => {
    e.preventDefault();
    const input = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      dueDate: dueDate ? format(dueDate, 'yyyy-MM-dd') : undefined,
      labels: labels.length ? labels : undefined,
      priority,
    };

    const result = CreateTaskValidator.validate(input);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    setSubmitError(undefined);
    try {
      if (task) {
        await props.onSubmit({
          title: input.title,
          description: form.description.trim(),
          dueDate: input.dueDate ?? null,
          labels,
          priority: priority ?? null,
        });
      } else {
        await props.onSubmit(input);
      }
      reset();
      onClose();
    } catch {
      setSubmitError(`Failed to ${task ? 'update' : 'create'} task. Please try again.`);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        /* istanbul ignore else -- open is prop-controlled; Radix only ever fires this with false */
        if (!open) handleClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? 'Edit task' : 'New task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground" htmlFor="task-title">
              Title <span className="text-destructive">*</span>
            </label>
            <Input
              id="task-title"
              placeholder="Task title"
              value={form.title}
              onChange={handleChange('title')}
              autoFocus
            />
            {fieldError('title') && (
              <span className="text-xs text-destructive">{fieldError('title')}</span>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground" htmlFor="task-description">
              Description
            </label>
            <textarea
              id="task-description"
              placeholder="Add a description..."
              value={form.description}
              onChange={handleChange('description')}
              rows={3}
              className="flex w-full rounded-lg border border-input bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            />
            {fieldError('description') && (
              <span className="text-xs text-destructive">{fieldError('description')}</span>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Due date</span>
            <DatePicker value={dueDate} onChange={setDueDate} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Labels</span>
            <LabelPicker value={labels} onChange={handleLabelsChange} />
            {fieldError('labels') && (
              <span className="text-xs text-destructive">{fieldError('labels')}</span>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Priority</span>
            <div className="flex gap-2">
              {TASK_PRIORITIES.map((value) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={priority === value ? 'default' : 'outline'}
                  aria-pressed={priority === value}
                  onClick={() => setPriority((current) => (current === value ? undefined : value))}
                >
                  {PRIORITY_LABEL[value]}
                </Button>
              ))}
            </div>
          </div>
          {submitError && <span className="text-xs text-destructive">{submitError}</span>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!form.title.trim()}>
              {task ? 'Save changes' : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
