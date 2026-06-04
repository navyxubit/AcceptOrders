import { useI18n } from "../i18n";

const rawDisputes = [
  { id: 1, task: "ML Data Annotation", filedBy: "AI Vision Labs", against: "Mike Johnson", reason: "Quality not meeting spec", status: "Open" as const },
  { id: 2, task: "Brand Guidelines", filedBy: "GreenShop Ltd.", against: "Alex Chen", reason: "Late delivery", status: "Resolved" as const },
  { id: 3, task: "Mobile App UI", filedBy: "Sarah Kim", against: "FitLife Co.", reason: "Scope creep", status: "Under Review" as const },
];

export default function Disputes() {
  const { t } = useI18n();

  const statusKey: Record<string, string> = { "Open": "open", "Resolved": "resolved", "Under Review": "underReview" };

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t("disputes")} ({rawDisputes.length})</h2>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-left text-slate-500"><th className="px-4 py-3">{t("task")}</th><th className="px-4 py-3">{t("filedBy")}</th><th className="px-4 py-3">{t("against")}</th><th className="px-4 py-3">{t("reason")}</th><th className="px-4 py-3">{t("status")}</th></tr></thead>
          <tbody>
            {rawDisputes.map((d) => (
              <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{d.task}</td>
                <td className="px-4 py-3 text-slate-500">{d.filedBy}</td>
                <td className="px-4 py-3 text-slate-500">{d.against}</td>
                <td className="px-4 py-3 text-slate-500">{d.reason}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    d.status === "Open" ? "bg-red-100 text-red-700" : d.status === "Under Review" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
                  }`}>{t(statusKey[d.status] as any)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
