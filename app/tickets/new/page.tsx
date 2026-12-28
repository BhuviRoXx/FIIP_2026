"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { TicketPriority } from "@/lib/tickets";

const priorities: TicketPriority[] = ["Low", "Medium", "High"];

export default function NewTicketPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [titleError, setTitleError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (title.trim() === "") {
      setTitleError("Please enter a title");
      return;
    }

    setTitleError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          priority,
        }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 400 && data?.error === "Please enter a title") {
          setTitleError(data.error);
        } else {
          setSubmitError(
            typeof data?.error === "string"
              ? data.error
              : "Could not create ticket. Please try again.",
          );
        }
        return;
      }

      router.push("/");
    } catch (error) {
      console.error("Failed to create ticket:", error);
      setSubmitError("Could not create ticket. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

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

        <h1 className="mt-6 text-2xl font-bold text-neutral-900">New Ticket</h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-4 rounded-lg border border-neutral-200 bg-white p-6"
        >
          <div>
            <label
              htmlFor="ticket-title"
              className="block text-sm font-medium text-neutral-700"
            >
              Title
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <input
                id="ticket-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (titleError && event.target.value.trim() !== "") {
                    setTitleError("");
                  }
                }}
                aria-invalid={titleError ? "true" : undefined}
                aria-describedby={titleError ? "ticket-title-error" : undefined}
                className="w-full flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
              />
              {titleError && (
                <span
                  id="ticket-title-error"
                  className="text-sm text-red-600"
                >
                  {titleError}
                </span>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="ticket-description"
              className="block text-sm font-medium text-neutral-700"
            >
              Description
            </label>
            <textarea
              id="ticket-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="mt-5">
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
              className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none sm:w-48"
            >
              {priorities.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {submitError && (
            <p className="mt-5 text-sm text-red-600">{submitError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </main>
    </div>
  );
}
