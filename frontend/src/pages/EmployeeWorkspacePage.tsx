import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { apiRequest } from "../services/api";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  due_at: string | null;
  created_at: string;
};

const statusLabels: Record<Task["status"], string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function EmployeeWorkspacePage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest<Task[]>("/tasks");
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function updateStatus(taskId: string, status: Task["status"]) {
    setUpdating(taskId);
    setError("");

    try {
      await apiRequest(`/tasks/${taskId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update task.");
    } finally {
      setUpdating(null);
    }
  }

  if (!user) return null;

  const completed = tasks.filter((task) => task.status === "completed").length;
  const active = tasks.filter((task) => task.status === "in_progress").length;
  const pending = tasks.filter((task) => task.status === "pending").length;

  return (
    <main className="employee-workspace">
      <header className="employee-topbar">
        <div className="auth-brand">Relay<span>OS</span></div>
        <button onClick={logout} className="employee-logout">Sign out</button>
      </header>

      <section className="employee-welcome">
        <span className="eyebrow">YOUR COMPANY WORKSPACE</span>
        <h1>Welcome back, {user.first_name}.</h1>
        <p>Your daily operations and assigned responsibilities.</p>
      </section>

      <section className="employee-profile-card">
        <div className="employee-profile-avatar">
          {user.first_name?.[0]}{user.last_name?.[0]}
        </div>
        <div>
          <h2>{user.first_name} {user.last_name}</h2>
          <p>{user.email}</p>
          <span className="employee-role">{user.role}</span>
        </div>
      </section>

      <section className="employee-work-section">
        <div className="employee-tasks-heading">
          <div>
            <h2>My work</h2>
            <p>Your tasks assigned by your team.</p>
          </div>
          <button onClick={() => void loadTasks()} className="employee-logout">
            Refresh tasks
          </button>
        </div>

        <div className="employee-task-stats">
          <article><span>Total tasks</span><strong>{tasks.length}</strong></article>
          <article><span>Pending</span><strong>{pending}</strong></article>
          <article><span>In progress</span><strong>{active}</strong></article>
          <article><span>Completed</span><strong>{completed}</strong></article>
        </div>

        {error && <p className="tasks-error">{error}</p>}

        {loading ? (
          <p>Loading your tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="employee-empty-state">
            <h3>Your task queue is clear</h3>
            <p>New tasks assigned to you will appear here.</p>
          </div>
        ) : (
          <div className="employee-task-list">
            {tasks.map((task) => (
              <article className="employee-task-card" key={task.id}>
                <div className="employee-task-main">
                  <div>
                    <span className={`task-priority priority-${task.priority}`}>
                      {task.priority}
                    </span>
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                    {task.due_at && (
                      <small>
                        Due: {new Date(task.due_at).toLocaleString()}
                      </small>
                    )}
                  </div>
                  <label className="employee-task-status">
                    <span>Status</span>
                    <select
                      value={task.status}
                      disabled={updating === task.id}
                      onChange={(event) =>
                        void updateStatus(task.id, event.target.value as Task["status"])
                      }
                    >
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
