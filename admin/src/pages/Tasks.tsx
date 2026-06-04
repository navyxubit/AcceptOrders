import { useI18n } from "../i18n";

const rawTasks = [
  { id: 1, title: "E-commerce Logo Design", employer: "EcoCart Inc.", budget: "¥5,000", status: "Open" as const, bids: 8 },
  { id: 2, title: "React Admin Dashboard", employer: "TechStart Inc.", budget: "¥15,000", status: "In Progress" as const, bids: 14 },
  { id: 3, title: "Product Translation EN→JA", employer: "GlobalShop", budget: "¥8,000", status: "Completed" as const, bids: 18 },
  { id: 4, title: "Fitness App UI Kit", employer: "FitLife Co.", budget: "¥12,000", status: "Open" as const, bids: 6 },
  { id: 5, title: "ML Data Annotation", employer: "AI Vision Labs", budget: "$1,500", status: "Disputed" as const, bids: 22 },
];

export default function Tasks() {
  const { t } = useI18n();

  const statusKey: Record<string, string> = {
    Open: "open", "In Progress": "inProgress", Completed: "completed", Disputed: "disputed",
  };
  const statusColor = (s: string) =>
    s === "Open" ? "bg-green-100 text-green-700" : s === "In Progress" ? "bg-blue-100 text-blue-700" :
    s === "Disputed" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500";

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t("tasks")} ({rawTasks.length})</h2>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-left text-slate-500"><th className="px-4 py-3">{t("task")}</th><th className="px-4 py-3">{t("employer")}</th><th className="px-4 py-3">{t("budget")}</th><th className="px-4 py-3">{t("status")}</th><th className="px-4 py-3">{t("bids")}</th></tr></thead>
          <tbody>
            {rawTasks.map((tk) => (
              <tr key={tk.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{tk.title}</td>
                <td className="px-4 py-3 text-slate-500">{tk.employer}</td>
                <td className="px-4 py-3">{tk.budget}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(tk.status)}`}>{t(statusKey[tk.status] as any)}</span></td>
                <td className="px-4 py-3">{tk.bids}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
