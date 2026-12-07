import { useCallback, useEffect, useState } from "react";
import { Search, Plus, RefreshCw, ClipboardList } from "lucide-react";
import { apiRequest } from "../services/api";

type RequestItem = {
  id: string;
  reference: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  created_at: string;
};

const statuses = ["new", "triaged", "in_progress", "resolved", "closed"];
const priorities = ["low", "medium", "high", "urgent"];

export default function RequestsPage() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [saving, setSaving] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (priority) params.set("priority", priority);
      const query = params.toString();
      const data = await apiRequest<RequestItem[]>(
        `/requests${query ? `?${query}` : ""}`
      );
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load requests.");
    } finally {
      setLoading(false);
    }
  }, [search, status, priority]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadRequests(), 300);
    return () => window.clearTimeout(timer);
  }, [loadRequests]);

  async function createRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest<RequestItem>("/requests", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          priority: newPriority,
        }),
      });
      setTitle("");
      setDescription("");
      setNewPriority("medium");
      setShowForm(false);
      await loadRequests();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create request.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id: string, next: string) {
    try {
      await apiRequest<RequestItem>(`/requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      await loadRequests();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update request.");
    }
  }

  return (
    <main className="page-content">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">CUSTOMER OPERATIONS</p>
          <h1>Service Requests</h1>
          <p>Manage and prioritise incoming business requests.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(!showForm)}>
          <Plus size={17} /> New request
        </button>
      </header>

      {showForm && (
        <form className="request-form" onSubmit={createRequest}>
          <h2>Create a request</h2>
          <label>Title
            <input value={title} onChange={e => setTitle(e.target.value)}
              minLength={2} maxLength={180} required />
          </label>
          <label>Description
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              rows={3} />
          </label>
          <label>Priority
            <select value={newPriority} onChange={e => setNewPriority(e.target.value)}>
              {priorities.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <button className="primary-button" disabled={saving}>
            {saving ? "Creating..." : "Create request"}
          </button>
          <button type="button" className="secondary-button"
            onClick={() => setShowForm(false)}>Cancel</button>
        </form>
      )}

      <section className="request-toolbar">
        <div className="request-search">
          <Search size={17} />
          <input placeholder="Search requests..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {priorities.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <button className="secondary-button" onClick={() => void loadRequests()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </section>

      {error && <p className="request-error">{error}</p>}

      <section className="request-list">
        {loading ? (
          <p>Loading requests...</p>
        ) : items.length === 0 ? (
          <div className="request-empty">
            <ClipboardList size={30} />
            <h3>No requests found</h3>
            <p>Create a request or change your filters.</p>
          </div>
        ) : items.map(item => (
          <article className="request-card" key={item.id}>
            <div className="request-card-main">
              <span className="request-reference">{item.reference}</span>
              <h3>{item.title}</h3>
              {item.description && <p>{item.description}</p>}
              <small>{new Date(item.created_at).toLocaleDateString()}</small>
            </div>
            <div className="request-card-meta">
              <span className={`priority-tag priority-${item.priority}`}>
                {item.priority}
              </span>
              <select value={item.status}
                aria-label={`Status for ${item.reference}`}
                onChange={e => void changeStatus(item.id, e.target.value)}>
                {statuses.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
              </select>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
