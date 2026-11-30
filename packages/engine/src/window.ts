import { z } from 'zod';
import { taskSchema } from './task.ts';
import { instant, isBefore, whenFieldsParsed } from './time.ts';

/**
 * A window: a start, an end, and the tasks inside it (see docs/ENGINE.md).
 * Every task must fit inside the window. A task with `at` must lie inside it
 * and not overlap the other tasks with `at`. A task without `at` must be no
 * longer than the window; where it goes is up to scheduling.
 */
export const windowSchema = z
  .object({
    start: instant,
    end: instant,
    tasks: z.array(taskSchema).default([]),
  })
  .refine(({ start, end }) => isBefore(start, end), {
    message: 'a window must end after it starts',
    path: ['end'],
    ...whenFieldsParsed,
  })
  .superRefine(({ start, end, tasks }, context) => {
    const fixed: { index: number; start: Temporal.Instant; end: Temporal.Instant }[] = [];
    tasks.forEach((task, index) => {
      const taskStart = task.at ?? start;
      const taskEnd = taskStart.add(task.duration);
      if (isBefore(taskStart, start) || isBefore(end, taskEnd)) {
        context.addIssue({ code: 'custom', message: 'a task must fit inside its window', path: ['tasks', index] });
      }
      if (task.at) fixed.push({ index, start: taskStart, end: taskEnd });
    });
    fixed.sort((a, b) => Temporal.Instant.compare(a.start, b.start));
    fixed.forEach((task, i) => {
      const previous = fixed[i - 1];
      if (previous && isBefore(task.start, previous.end)) {
        context.addIssue({ code: 'custom', message: 'tasks must not overlap', path: ['tasks', task.index] });
      }
    });
  }, whenFieldsParsed);

export type Window = z.output<typeof windowSchema>;
