import { useState, useEffect } from "react";
import { useI18n } from "../i18n";
import { useAuth } from "../auth";

interface User {
  id: number; name: string; email: string; account_type: string;
  level: number; credit_score: number; verified: boolean; created_at: string;
}

interface UserDetail extends User {
  bio: string; location: string; completed_tasks: number; rating: number;
}

const API = "/api/v1/admin";

function authHeaders(token: string) {
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

async function fetchUsers(token: string, q = "", page = 1): Promise<{ items: User[]; total: number }> {
  const res = await fetch(`${API}/users?page=${page}&page_size=20&q=${encodeURIComponent(q)}`, { headers: authHeaders(token) });
  const json = await res.json();
  return json.data || { items: [], total: 0 };
}

async function fetchUserDetail(token: string, id: number): Promise<UserDetail> {
  const res = await fetch(`${API}/users/${id}`, { headers: authHeaders(token) });
  const json = await res.json();
  return json.data;
}

async function updateUser(token: string, id: number, data: Record<string, any>) {
  await fetch(`${API}/users/${id}`, {
    method: "PATCH", headers: authHeaders(token), body: JSON.stringify(data),
  });
}

export default function Users() {
  const { t } = useI18n();
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Detail modal
  const [selected, setSelected] = useState<UserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Edit state
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editLevel, setEditLevel] = useState(0);
  const [editCredit, setEditCredit] = useState(0);
  const [editVerified, setEditVerified] = useState(false);

  const loadUsers = async () => {
    setLoading(true); setError("");
    try {
      if (!token) return;
      const data = await fetchUsers(token, q, page);
      setUsers(data.items || []);
      setTotal(data.total || 0);
    } catch { setError("Failed to load"); }
    setLoading(false);
  };

  useEffect(() => { loadUsers(); }, [page]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); loadUsers(); };

  const handleView = async (id: number) => {
    setDetailLoading(true);
    try {
      if (!token) return;
      const d = await fetchUserDetail(token, id);
      setSelected(d);
      setEditName(d.name); setEditLevel(d.level); setEditCredit(d.credit_score); setEditVerified(d.verified);
    } catch { setError("Failed to load detail"); }
    setDetailLoading(false);
  };

  const handleSave = async () => {
    if (!selected || !token) return;
    await updateUser(token, selected.id, {
      display_name: editName, level: editLevel, credit_score: editCredit, verified: editVerified,
    });
    setEditing(false);
    setSelected(null);
    loadUsers();
  };

  const handleBan = async () => {
    if (!selected || !token || !confirm("Ban this user?")) return;
    await updateUser(token, selected.id, { ban: true });
    setSelected(null);
    loadUsers();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold">{t("users")} ({total})</h2>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="px-3 py-1.5 border rounded text-sm w-56" />
          <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm">Search</button>
        </form>
      </div>

      {loading && <p className="text-slate-500 text-sm">Loading...</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {!loading && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 text-left text-slate-500">
              <th className="px-4 py-3">{t("name")}</th><th className="px-4 py-3">{t("email")}</th>
              <th className="px-4 py-3">{t("type")}</th><th className="px-4 py-3">{t("level")}</th>
              <th className="px-4 py-3">{t("credit")}</th><th className="px-4 py-3">{t("verified")}</th>
              <th className="px-4 py-3">Actions</th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50 cursor-pointer" onClick={() => handleView(u.id)}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-500">{u.email}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${u.account_type === "FREELANCER" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"}`}>{u.account_type === "FREELANCER" ? t("freelancer") : "Employer"}</span></td>
                  <td className="px-4 py-3">{u.account_type === "FREELANCER" ? u.level : "—"}</td>
                  <td className="px-4 py-3">{u.credit_score}</td>
                  <td className="px-4 py-3">{u.verified ? "✅" : "❌"}</td>
                  <td className="px-4 py-3"><button className="text-blue-600 hover:underline text-xs">View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-center gap-2 mt-4">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1 text-sm border rounded disabled:opacity-40">← Prev</button>
        <span className="px-2 py-1 text-sm text-slate-500">Page {page}</span>
        <button onClick={() => setPage(page + 1)} className="px-3 py-1 text-sm border rounded">Next →</button>
      </div>

      {/* Detail/Edit Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => { setSelected(null); setEditing(false); }}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl" onClick={(e) => e.stopPropagation()}>
            {detailLoading ? <p className="text-slate-500">Loading...</p> : editing ? (
              <>
                <h3 className="font-bold text-lg mb-4">Edit User</h3>
                <div className="space-y-3">
                  <div><label className="text-xs text-slate-500">Name</label><input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-3 py-2 border rounded text-sm mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-slate-500">Level</label><input type="number" value={editLevel} onChange={(e) => setEditLevel(+e.target.value)} className="w-full px-3 py-2 border rounded text-sm mt-1" /></div>
                    <div><label className="text-xs text-slate-500">Credit Score</label><input type="number" value={editCredit} onChange={(e) => setEditCredit(+e.target.value)} className="w-full px-3 py-2 border rounded text-sm mt-1" /></div>
                  </div>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={editVerified} onChange={(e) => setEditVerified(e.target.checked)} /><span className="text-sm">Verified</span></label>
                </div>
                <div className="flex gap-3 mt-5">
                  <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded text-sm">Save</button>
                  <button onClick={() => setEditing(false)} className="px-4 py-2 border rounded text-sm">Cancel</button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{selected.name}</h3>
                    <p className="text-sm text-slate-500">{selected.email}</p>
                  </div>
                  <button onClick={() => { setSelected(null); setEditing(false); }} className="text-slate-400 hover:text-slate-600 text-xl">×</button>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-slate-50 rounded-lg p-3 text-center"><p className="text-lg font-bold">{selected.level}</p><p className="text-xs text-slate-500">{t("level")}</p></div>
                  <div className="bg-slate-50 rounded-lg p-3 text-center"><p className="text-lg font-bold">{selected.credit_score}</p><p className="text-xs text-slate-500">{t("credit")}</p></div>
                  <div className="bg-slate-50 rounded-lg p-3 text-center"><p className="text-lg font-bold">{selected.rating?.toFixed(1) || "—"}</p><p className="text-xs text-slate-500">Rating</p></div>
                </div>
                <div className="text-sm text-slate-600 space-y-1 mb-4">
                  <p>Type: {selected.account_type}</p>
                  <p>Completed: {selected.completed_tasks} tasks</p>
                  <p>Location: {selected.location || "—"}</p>
                  <p>Bio: {selected.bio || "—"}</p>
                  <p>Joined: {selected.created_at?.slice(0, 10)}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(true)} className="px-4 py-2 bg-blue-600 text-white rounded text-sm">Edit</button>
                  <button onClick={handleBan} className="px-4 py-2 bg-red-600 text-white rounded text-sm">Ban</button>
                  <button onClick={() => setSelected(null)} className="px-4 py-2 border rounded text-sm">Close</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
