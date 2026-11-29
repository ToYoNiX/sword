# Scheduling

> Status: open problem. No algorithm is chosen yet; this doc collects what's
> known while a solution is investigated.

Scheduling is how the engine decides where tasks (see [TASKS.md](TASKS.md))
go in free time.

## Two problems, not one

A calendar scheduler makes two separate decisions, and each one matches a
problem operating systems already solve:

1. **Order**: which task gets considered next. That's CPU scheduling, where
   the question is "what runs next from the queue."
2. **Placement**: where in free time a task goes. That's memory allocation,
   where the question is "which free hole does this block go in."

In memory terms, time is the address space. Busy windows are blocks already
allocated, a task is an allocation request of `duration` bytes, and a free
gap is a hole. The original engine combined one answer to each: "priority,
then longest first" for order, and first fit or best fit for placement.

There's one important difference. A CPU scheduler is **online**: jobs arrive
while it runs, and it only decides what happens now. Sword is **offline**: it
knows every task in the planning horizon up front. That's closer to how
factories plan jobs on machines, a field called *machine scheduling*. It also
means Sword can afford to think harder than a CPU can.

## Terms from memory allocation

- **External fragmentation**: there's enough free space in total, but it's in
  pieces too small to use. In a calendar, that's an hour of free time split
  into six useless 10-minute gaps.
- **Internal fragmentation**: wasted space inside an allocated block. For a
  person, some of this is deliberate: a buffer between tasks.
- **Coalescing**: merging neighboring free holes into one.
- **Compaction**: moving allocated blocks to close the gaps. For a person,
  that's moving tasks around, which breaks their trust in the plan. The
  original avoided it for exactly that reason.

The offline version of memory allocation is **bin packing**, which is the
version Sword is actually in. Its classic heuristics are *First Fit
Decreasing* and *Best Fit Decreasing*: sort the items biggest first, then
place each one. "Longest first" in the original came from here.

## Where humans differ from CPUs

1. **Context switches are expensive.** Preemption is cheap for a CPU and
   costly for a person, so splitting a task is something the user chooses,
   not a default. There's a theory result behind this: with preemption, a
   single machine can meet its deadlines easily (EDF, earliest deadline
   first, does it). Without preemption, deciding whether every task can meet
   its window and deadline is NP-hard (the problem `1|r_j|L_max` in
   scheduling notation). Splitting tasks into chunks is what makes the
   problem easy. For a person that's a trade-off, not a free win.
2. **Time isn't uniform.** One memory address is as good as the next. 06:00
   and 23:00 aren't equally good hours for a person.
3. **Stability matters.** A CPU doesn't care if the plan changes every
   millisecond. A person needs tomorrow to look the same when they check
   again.
4. **Starvation is real.** Low-priority tasks that never get scheduled are
   the human version of starvation. Aging, the CPU fix, translates directly:
   the longer a task waits, the higher its priority.
5. **Overload behavior matters.** EDF meets every deadline when they can all
   be met. When they can't, it fails in a cascade, with many jobs missing.
   For a person, Moore–Hodgson is often better: it minimizes the *number* of
   late tasks by dropping the longest one whenever the schedule overflows.

## Open

Which algorithm to use for order and for placement is still being
investigated.
