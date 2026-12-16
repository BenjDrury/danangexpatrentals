import { getTasks } from "@/lib/data/tasks";
import { AddTaskForm, TaskCard } from "./TaskCard";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const { open, upcoming, done, missingTable } = await getTasks();

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Tasks</h1>
      <p className="page-lead">
        Every new request for a listing adds a task to reach out to its realtor, with a ready Vietnamese WhatsApp
        message. If we already chatted with that realtor, the follow-up message is picked. A realtor who reaches the
        listing target and has never been messaged gets a task to invite them to Partner Studio.
      </p>

      {missingTable ? (
        <p className="surface mt-6 px-5 py-6 text-sm text-muted">
          The tasks table is missing. Run supabase/53-admin-tasks-and-auto-reply.sql.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          <AddTaskForm />
          {open.length === 0 ? (
            <p className="surface px-5 py-10 text-center text-muted">Nothing to do. New leads will show up here.</p>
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
                <span className="ml-2 font-normal text-muted">Each moves up here on its due date, when it is also emailed.</span>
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
