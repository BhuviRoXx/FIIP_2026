"use client";

import Link from "next/link";
import {
  Suspense,
  use,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import StatusBadge from "@/components/status-badge";
import type {
  Reply,
  Ticket,
  TicketPriority,
  TicketStatus,
  User,
} from "@/lib/tickets";

type TicketPageProps = {
  params: Promise<{ id: string }>;
};

type LoadState = "loading" | "ready" | "not-found" | "error";

const statuses: TicketStatus[] = ["Open", "In progress", "Closed"];
const priorities: TicketPriority[] = ["Low", "Medium", "High"];

export default function TicketPage({ params }: TicketPageProps) {
  return (
    <Suspense fallback={<TicketShell />}>
      <TicketDetails params={params} />
    </Suspense>
  );
}

function TicketDetails({ params }: TicketPageProps) {
  const { id } = use(params);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [users, setUsers] = useState<User[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);

  const [status, setStatus] = useState<TicketStatus>("Open");
  const [priority, setPriority] = useState<TicketPriority>("Low");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<TicketPriority | null>(null);
  const [suggestMessage, setSuggestMessage] = useState("");
  const [suggestError, setSuggestError] = useState("");

  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyWarning, setReplyWarning] = useState("");
  const [replyError, setReplyError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTicket() {
      setLoadState("loading");
      setTicket(null);
      setUsers([]);
      setReplies([]);
      setSaveMessage("");
      setSaveError("");
      setSuggestion(null);
      setSuggestMessage("");
      setSuggestError("");
      setReplyMessage("");
      setReplyWarning("");
      setReplyError("");

      try {
        const response = await fetch(`/api/tickets/${id}`, {
          cache: "no-store",
        });

        if (response.status === 404) {
          if (!cancelled) {
            setLoadState("not-found");
          }
          return;
        }

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.error || "Could not load ticket.");
        }

        if (!cancelled) {
          if (data?.ticket) {
            const loadedTicket = data.ticket as Ticket;
            setTicket(loadedTicket);
            setStatus(loadedTicket.status);
            setPriority(loadedTicket.priority);
            setAssignedTo(
              loadedTicket.assigned_to === null ||
                loadedTicket.assigned_to === undefined
                ? ""
                : String(loadedTicket.assigned_to),
            );
            setUsers(Array.isArray(data.users) ? (data.users as User[]) : []);
            setReplies(
              Array.isArray(data.replies) ? (data.replies as Reply[]) : [],
            );
            setLoadState("ready");
          } else {
            setLoadState("error");
          }
        }
      } catch (error) {
        console.error("Failed to load ticket:", error);
        if (!cancelled) {
          setLoadState("error");
        }
      }
    }

    loadTicket();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveMessage("");
    setSaveError("");

    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assigned_to: assignedTo === "" ? null : Number(assignedTo),
        }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSaveError(
          typeof data?.error === "string"
            ? data.error
            : "Could not save changes. Please try again.",
        );
        return;
      }

      if (data?.ticket) {
        const updatedTicket = data.ticket as Ticket;
        setTicket(updatedTicket);
        setStatus(updatedTicket.status);
        setPriority(updatedTicket.priority);
        setAssignedTo(
          updatedTicket.assigned_to === null ||
            updatedTicket.assigned_to === undefined
            ? ""
            : String(updatedTicket.assigned_to),
        );
      }

      setSaveMessage("Changes saved.");
    } catch (error) {
      console.error("Failed to save changes:", error);
      setSaveError("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSuggest() {
    setSuggesting(true);
    setSuggestion(null);
    setSuggestMessage("");
    setSuggestError("");

    try {
      const response = await fetch(`/api/tickets/${id}/suggest`, {
        method: "POST",
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSuggestError(
          typeof data?.error === "string"
            ? data.error
            : "Could not get an AI suggestion.",
        );
        return;
      }

      if (
        data?.priority === "Low" ||
        data?.priority === "Medium" ||
        data?.priority === "High"
      ) {
        setSuggestion(data.priority);
      } else {
        setSuggestError("The AI response did not include a valid priority.");
      }
    } catch (error) {
      console.error("Failed to get AI suggestion:", error);
      setSuggestError("Could not get an AI suggestion. Please try again.");
    } finally {
      setSuggesting(false);
    }
  }

  function handleUseSuggestion() {
    if (!suggestion) {
      return;
    }

    setPriority(suggestion);
    setSuggestMessage(
      `Priority set to ${suggestion}. Click Save changes to save it.`,
    );
    setSuggestion(null);
    setSuggestError("");
  }

  async function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReplyMessage("");
    setReplyWarning("");
    setReplyError("");

    if (replyBody.trim() === "") {
      setReplyError("Please enter a reply.");
      return;
    }

    setSendingReply(true);

    try {
      const response = await fetch(`/api/tickets/${id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: replyBody }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setReplyError(
          typeof data?.error === "string"
            ? data.error
            : "Could not send reply. Please try again.",
        );
        return;
      }

      if (data?.reply) {
        setReplies((current) => [...current, data.reply as Reply]);
      }

      setReplyBody("");

      if (data?.emailSent === false) {
        setReplyWarning(
          typeof data?.warning === "string"
            ? data.warning
            : "Reply saved, but the email could not be sent.",
        );
      } else {
        setReplyMessage("Reply sent.");
      }
    } catch (error) {
      console.error("Failed to send reply:", error);
      setReplyError("Could not send reply. Please try again.");
    } finally {
      setSendingReply(false);
    }
  }

  if (loadState === "loading") {
    return (
      <TicketShell>
        <div className="mt-6 rounded-lg border border-neutral-200 bg-white px-6 py-8 text-center text-sm text-neutral-600">
          Loading ticket...
        </div>
      </TicketShell>
    );
  }

  if (loadState === "error") {
    return (
      <TicketShell>
        <div className="mt-6 rounded-lg border border-neutral-200 bg-white px-6 py-8 text-center text-sm text-red-600">
          Could not load ticket. Please refresh and try again.
        </div>
      </TicketShell>
    );
  }

  if (loadState === "not-found" || !ticket) {
    return (
      <TicketShell>
        <div className="mt-6 rounded-lg border border-neutral-200 bg-white px-6 py-8 text-center">
          <h1 className="text-lg font-bold text-neutral-900">
            Ticket not found
          </h1>
        </div>
      </TicketShell>
    );
  }

  return (
    <TicketShell>
      <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-neutral-900">
            {ticket.title}
          </h1>
          <StatusBadge status={ticket.status} />
        </div>

        <p className="mt-4 text-sm text-neutral-600">
          Priority:{" "}
          <span
            className={
              ticket.priority === "High"
                ? "font-bold text-neutral-900"
                : "font-medium text-neutral-700"
            }
          >
            {ticket.priority}
          </span>
        </p>

        <div className="mt-5 border-t border-neutral-200 pt-5">
          <h2 className="text-sm font-medium text-neutral-700">Description</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {ticket.description}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-bold text-neutral-900">
          Work on this ticket
        </h2>

        <form onSubmit={handleSave} className="mt-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="ticket-status"
                className="block text-sm font-medium text-neutral-700"
              >
                Status
              </label>
              <select
                id="ticket-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as TicketStatus)
                }
                className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
              >
                {statuses.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-priority"
                className="block text-sm font-medium text-neutral-700"
              >
                Priority
              </label>
              <select
                id="ticket-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TicketPriority)
                }
                className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
              >
                {priorities.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-assigned-to"
                className="block text-sm font-medium text-neutral-700"
              >
                Assigned to
              </label>
              <select
                id="ticket-assigned-to"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
                className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Nobody</option>
                {users.map((user) => (
                  <option key={user.id} value={String(user.id)}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 border-t border-neutral-200 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSuggest}
                disabled={suggesting || saving}
                className="rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
              >
                {suggesting ? "Thinking..." : "Suggest"}
              </button>
              {suggestion && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm text-neutral-700">
                    Suggested priority:{" "}
                    <span className="font-bold text-neutral-900">
                      {suggestion}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleUseSuggestion}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Use
                  </button>
                </div>
              )}
            </div>
            {suggestMessage && (
              <p className="mt-3 text-sm text-green-700" role="status">
                {suggestMessage}
              </p>
            )}
            {suggestError && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {suggestError}
              </p>
            )}
          </div>

          {saveMessage && (
            <p className="mt-4 text-sm text-green-700" role="status">
              {saveMessage}
            </p>
          )}
          {saveError && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {saveError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>

      <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-bold text-neutral-900">Replies</h2>

        <form onSubmit={handleReply} className="mt-4">
          <label
            htmlFor="reply-body"
            className="block text-sm font-medium text-neutral-700"
          >
            Reply
          </label>
          <textarea
            id="reply-body"
            value={replyBody}
            onChange={(event) => setReplyBody(event.target.value)}
            rows={3}
            className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
          />

          {replyMessage && (
            <p className="mt-3 text-sm text-green-700" role="status">
              {replyMessage}
            </p>
          )}
          {replyWarning && (
            <p className="mt-3 text-sm text-orange-700" role="status">
              {replyWarning}
            </p>
          )}
          {replyError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {replyError}
            </p>
          )}

          <button
            type="submit"
            disabled={sendingReply}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sendingReply ? "Sending..." : "Send"}
          </button>
        </form>

        <div className="mt-6 border-t border-neutral-200 pt-5">
          <h3 className="text-sm font-medium text-neutral-700">
            Old replies
          </h3>

          {replies.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-600">No replies yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {replies.map((reply) => (
                <li
                  key={reply.id}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 p-3"
                >
                  <p className="whitespace-pre-wrap text-sm text-neutral-700">
                    {reply.body}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500">
                    {new Date(reply.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </TicketShell>
  );
}

function TicketShell({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="w-full bg-blue-600">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <span className="text-lg font-bold text-white">Support Desk</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to list
        </Link>
        {children}
      </main>
    </div>
  );
}
