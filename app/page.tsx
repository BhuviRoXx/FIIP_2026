import StatusBadge from "@/components/status-badge";
import { tickets } from "@/lib/tickets";

export default function Home() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="w-full bg-blue-600">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <span className="text-lg font-bold text-white">Support Desk</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <h1 className="text-2xl font-bold text-neutral-900">Support Desk</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Report problems with college facilities and track their progress.
        </p>

        <p className="mt-6 text-sm font-medium text-neutral-700">
          {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"}
        </p>

        <div className="mt-2 overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-neutral-200 bg-white text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="border-t border-neutral-200 first:border-t-0 hover:bg-neutral-50"
                >
                  <td className="px-4 py-3 text-neutral-600">{ticket.id}</td>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    {ticket.title}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td
                    className={`px-4 py-3 text-neutral-600 ${
                      ticket.priority === "High" ? "font-bold" : ""
                    }`}
                  >
                    {ticket.priority}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
