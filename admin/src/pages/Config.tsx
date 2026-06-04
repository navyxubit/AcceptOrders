import { useState } from "react";
import { useI18n } from "../i18n";

export default function Config() {
  const { t } = useI18n();
  const [commission, setCommission] = useState(5);
  const [bidLimit, setBidLimit] = useState(5000);
  const [autoRelease, setAutoRelease] = useState(true);
  const [autoDays, setAutoDays] = useState(7);

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t("config")}</h2>
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold mb-4">{t("commissionRate")}</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-500">{t("commissionRate")}: {commission}%</label>
              <input type="range" min={0} max={20} step={0.5} value={commission} onChange={(e) => setCommission(+e.target.value)} className="w-full" />
            </div>
            <div>
              <label className="text-xs text-slate-500">{t("maxBidAmount")}</label>
              <input type="number" value={bidLimit} onChange={(e) => setBidLimit(+e.target.value)} className="w-full px-3 py-2 border rounded text-sm mt-1" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold mb-4">{t("escrowSettings")}</h3>
          <div className="space-y-4">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={autoRelease} onChange={(e) => setAutoRelease(e.target.checked)} />
              <span className="text-sm">{t("autoRelease")}</span>
            </label>
            <div>
              <label className="text-xs text-slate-500">{t("autoReleaseDays")}</label>
              <input type="number" value={autoDays} onChange={(e) => setAutoDays(+e.target.value)} disabled={!autoRelease}
                className="w-full px-3 py-2 border rounded text-sm mt-1 disabled:opacity-40" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <button className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700">{t("saveConfig")}</button>
        <button className="px-4 py-2 border rounded text-sm">{t("resetDefaults")}</button>
      </div>
    </div>
  );
}
