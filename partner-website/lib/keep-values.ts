import { startTransition, type FormEvent } from "react";

/**
 * onSubmit for a useActionState form. `<form action>` makes React empty the fields once the action
 * returns, even when it returned an error, so people lose what they typed. This does not.
 */
export function keepValues(action: (data: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
}
