import { useI18n } from "../i18n";

export default function Dashboard() {
  const { t } = useI18n();

  const stats: { label: string; value: string }[] = [
    { label: t("totalUsers"), value: "1,248" },
    { label: t("activeTasks"), value: "342" },
    { label: t("escrowTotal"), value: "¥2.4M" },
    { label: t("monthlyGmv"), value: "¥856K" },
  ];

  const regs = [
    ["Alex Chen", t("freelancer"), "2h ago"],
    ["EcoCart Inc.", t("admin"), "5h ago"],
    ["Sarah Kim", t("freelancer"), "1d ago"],
  ];

  const tasks = [
    { title: "Logo Design", budget: "¥5,000", status: t("open") },
    { title: "API Integration", budget: "¥8,000", status: t("inProgress") },
    { title: "Translation EN→JA", budget: "¥2,000", status: t("completed") },
  ];

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm text-center">
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold mb-3">{t("recentRegistrations")}</h3>
          <table className="w-full text-sm"><tbody>
            {regs.map((r, i) => (
              <tr key={i} className="border-b border-slate-50">
                <td className="py-2 text-slate-900">{r[0]}</td><td className="py-2 text-slate-500">{r[1]}</td><td className="py-2 text-slate-400 text-right">{r[2]}</td>
              </tr>
            ))}
          </tbody></table>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold mb-3">{t("recentTasks")}</h3>
          <table className="w-full text-sm"><tbody>
            {tasks.map((tk, i) => (
              <tr key={i} className="border-b border-slate-50">
                <td className="py-2 text-slate-900">{tk.title}</td><td className="py-2 font-medium">{tk.budget}</td>
                <td className="py-2 text-right"><span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">{tk.status}</span></td>
              </tr>
            ))}
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
