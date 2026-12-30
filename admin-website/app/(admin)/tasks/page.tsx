import Link from "next/link";
import { getTasks } from "@/lib/data/tasks";
import { TASK_TYPES, matchesTaskType } from "@/lib/task-types";
import { AddTaskForm, TaskCard } from "./TaskCard";

export const dynamic = "force-dynamic";

const DONE_SHOWN = 15;

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const [{ type }, all] = await Promise.all([searchParams, getTasks()]);
  const active = TASK_TYPES.find((t) => t.key === type) ?? null;
  const pick = (list: typeof all.open) => (active ? list.filter((t) => matchesTaskType(t, active)) : list);
  const open = pick(all.open);
  const upcoming = pick(all.upcoming);
  const done = pick(all.done).slice(0, DONE_SHOWN);

  // Counts are tasks to do now, like the list below. Types with nothing open or upcoming are left out.
  const filters = [
    { key: null, label: "All", count: all.open.length },
    ...TASK_TYPES.filter(
      (t) => t === active || [...all.open, ...all.upcoming].some((task) => matchesTaskType(task, t)),
    ).map((t) => ({ key: t.key, label: t.label, count: all.open.filter((task) => matchesTaskType(task, t)).length })),
  ];

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Tasks</h1>
      <p className="page-lead">
        <strong>Renter wants a listing:</strong> someone asked about a listing, so message its realtor. Closes when you send
        the message. <strong>Waiting on a realtor:</strong> they have not answered about a renter. Comes back 2 days after
        your last message, or 3 days after a reply. Mark it done once you have an answer. <strong>Update a renter:</strong> you
        messaged the realtor of everything they asked about, so tell them. Closes when you send the message. <strong>Offer an account:</strong> a realtor has many listings here, so offer them a free login. Closes
        when they ask for access. <strong>No reply, mark as lost?</strong> they ignored your follow-up for 4 days; nothing
        changes until you decide. <strong>Send login link:</strong> you set the realtor
        to “Requested access” in the inbox. Closes when you send the link. <strong>Post on Facebook:</strong> the weekly homes are
        ready to copy. Closes when you mark every group as posted.
      </p>

      {all.missingTable ? (
        <p className="surface mt-6 px-5 py-6 text-sm text-muted">
          The tasks table is missing. Run supabase/53-admin-tasks-and-auto-reply.sql.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          <AddTaskForm />
          <nav aria-label="Filter by message type" className="flex flex-wrap gap-1.5 text-xs">
            {filters.map((f) => {
              const on = f.key === (active?.key ?? null);
              return (
                <Link
                  key={f.label}
                  href={f.key ? `/tasks?type=${f.key}` : "/tasks"}
                  scroll={false}
                  aria-current={on ? "true" : undefined}
                  className={`rounded-full border px-3 py-1 font-medium transition ${
                    on ? "border-ocean bg-ocean/10 text-ocean" : "border-line text-muted hover:text-charcoal"
                  }`}
                >
                  {f.label} ({f.count})
                </Link>
              );
            })}
          </nav>
          {open.length === 0 ? (
            <p className="surface px-5 py-10 text-center text-muted">
              {active ? "Nothing of this type to do now." : "Nothing to do. New leads will show up here."}
            </p>
          ) : (
            <ul className="space-y-3">
              {open.map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
            </ul>
          )}
          {upcoming.length > 0 ? (
            <details className="surface px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold text-charcoal">
                Upcoming ({upcoming.length})
                <span className="ml-2 font-normal text-muted">Dated tasks move up on their due date. Account offers on hold move up once the renter message is sent.</span>
              </summary>
              <ul className="mt-3 space-y-3">
                {upcoming.map((t) => (
                  <TaskCard key={t.id} task={t} />
                ))}
              </ul>
            </details>
          ) : null}
          {done.length > 0 ? (
            <details className="surface px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold text-charcoal">Done ({done.length})</summary>
              <ul className="mt-3 space-y-2">
                {done.map((t) => (
                  <TaskCard key={t.id} task={t} compact />
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      )}
    </div>
  );
}
