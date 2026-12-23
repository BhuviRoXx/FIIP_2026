import StatusBadge from "@/components/status-badge";
import { tickets } from "@/lib/tickets";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl bg-white px-6 py-10">
      <h1 className="text-2xl font-bold text-blue-700">Support Desk</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Report problems with college facilities and track their progress.
      </p>

      <div className="mt-6 overflow-hidden rounded-lg border border-neutral-200">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="px-4 py-2 font-medium">ID</th>
              <th className="px-4 py-2 font-medium">Title</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Priority</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr
                key={ticket.id}
                className="border-t border-neutral-200 bg-white"
              >
                <td className="px-4 py-2 text-neutral-600">{ticket.id}</td>
                <td className="px-4 py-2 font-medium text-neutral-900">
                  {ticket.title}
                </td>
                <td className="px-4 py-2">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-4 py-2 text-neutral-600">{ticket.priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
