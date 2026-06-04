import { useI18n } from "../i18n";

const rawEscrows = [
  { id: 1, task: "E-commerce Logo Design", amount: "¥5,000", released: "¥2,000", status: "Partially Released" as const, stages: "2/4" },
  { id: 2, task: "React Admin Dashboard", amount: "¥15,000", released: "¥0", status: "Held" as const, stages: "0/4" },
  { id: 3, task: "Translation EN→JA", amount: "¥8,000", released: "¥8,000", status: "Fully Released" as const, stages: "4/4" },
  { id: 4, task: "ML Data Annotation", amount: "$1,500", released: "$0", status: "Dispute Frozen" as const, stages: "0/2" },
  { id: 5, task: "Brand Guidelines", amount: "¥3,000", released: "¥3,000", status: "Refunded" as const, stages: "0/4" },
];

export default function Escrows() {
  const { t } = useI18n();

  const stats = [
    { label: t("totalHeld"), value: "¥23,500" },
    { label: t("released"), value: "¥13,000" },
    { label: t("frozenDispute"), value: "$1,500" },
    { label: t("commission"), value: "¥650" },
  ];

  const statusKey: Record<string, string> = {
    "Held": "held", "Partially Released": "partiallyReleased", "Fully Released": "fullyReleased",
    "Dispute Frozen": "disputeFrozen", "Refunded": "refunded",
  };
  const statusColor = (s: string) =>
    s === "Held" ? "bg-blue-100 text-blue-700" : s === "Partially Released" ? "bg-yellow-100 text-yellow-700" :
    s === "Fully Released" ? "bg-green-100 text-green-700" : s === "Dispute Frozen" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500";

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t("escrows")} ({rawEscrows.length})</h2>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm text-center">
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-left text-slate-500"><th className="px-4 py-3">{t("task")}</th><th className="px-4 py-3">{t("total")}</th><th className="px-4 py-3">{t("released")}</th><th className="px-4 py-3">{t("status")}</th><th className="px-4 py-3">{t("progress")}</th></tr></thead>
          <tbody>
            {rawEscrows.map((e) => (
              <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{e.task}</td>
                <td className="px-4 py-3">{e.amount}</td>
                <td className="px-4 py-3 text-green-700">{e.released}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(e.status)}`}>{t(statusKey[e.status] as any)}</span></td>
                <td className="px-4 py-3">{e.stages}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
