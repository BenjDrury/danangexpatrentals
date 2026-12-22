/** Every email a partner can switch on or off, with the one address they go to. */
export type EmailSettings = {
  email: string;
  /** Someone asked about one of their listings. */
  own: boolean;
  /** Someone is looking in an area they list in. */
  similar: boolean;
  /** A listing needs a "still available?" answer. Null while reminders cannot be sent. */
  tasks: boolean | null;
  /** Skip requests that clearly do not fit. */
  onlyFitting: boolean;
};
