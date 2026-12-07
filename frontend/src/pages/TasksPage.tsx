import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "../services/api";

type Employee = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: boolean;
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  assigned_to_id: string;
  created_by_id: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  due_at: string | null;
  created_at: string;
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    title: "",
    description: "",
    assigned_to_id: "",
    priority: "medium",
    due_at: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const taskData = await apiRequest<Task[]>("/tasks");
      setTasks(taskData);

      try {
        const employeeData = await apiRequest<Employee[]>("/employees");
        setEmployees(employeeData.filter((employee) => employee.is_active));
      } catch {
        setEmployees([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim() || null,
          assigned_to_id: form.assigned_to_id,
          priority: form.priority,
          due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
        }),
      });

      setForm({
        title: "",
        description: "",
        assigned_to_id: "",
        priority: "medium",
        due_at: "",
      });
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create task.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(taskId: string, status: Task["status"]) {
    setError("");

    try {
      await apiRequest(`/tasks/${taskId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update task.");
    }
  }

  function employeeName(id: string) {
    const employee = employees.find((item) => item.id === id);
    return employee
      ? `${employee.first_name} ${employee.last_name}`
      : "Team member";
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    return task.status === filter;
  });

  const completed = tasks.filter((task) => task.status === "completed").length;
  const inProgress = tasks.filter((task) => task.status === "in_progress").length;
  const pending = tasks.filter((task) => task.status === "pending").length;

  return (
    <main className="tasks-page">
      <header className="tasks-heading">
        <div>
          <span className="eyebrow">OPERATIONS MANAGEMENT</span>
          <h1>Tasks</h1>
          <p>Create, assign and monitor your company's operational work.</p>
        </div>
        <button className="tasks-primary-button" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Close form" : "+ Create task"}
        </button>
      </header>

      {error && <div className="tasks-error">{error}</div>}

      <section className="tasks-stats">
        <article><span>Total tasks</span><strong>{tasks.length}</strong></article>
        <article><span>Pending</span><strong>{pending}</strong></article>
        <article><span>In progress</span><strong>{inProgress}</strong></article>
        <article><span>Completed</span><strong>{completed}</strong></article>
      </section>

      {showForm && (
        <section className="tasks-form-panel">
          <h2>Create a task</h2>
          <form onSubmit={createTask}>
            <label>
              Task title
              <input
                required
                minLength={2}
                maxLength={180}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="What needs to be done?"
              />
            </label>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Add instructions or context..."
                rows={4}
              />
            </label>

            <div className="tasks-form-grid">
              <label>
                Assign to
                <select
                  required
                  value={form.assigned_to_id}
                  onChange={(e) => setForm({ ...form, assigned_to_id: e.target.value })}
                >
                  <option value="">Select a team member</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name} ({employee.role})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Priority
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>

              <label>
                Deadline
                <input
                  type="datetime-local"
                  value={form.due_at}
                  onChange={(e) => setForm({ ...form, due_at: e.target.value })}
                />
              </label>
            </div>

            {employees.length === 0 && (
              <p className="tasks-hint">
                No active employees were found. Create an employee account before assigning tasks.
              </p>
            )}

            <button
              className="tasks-primary-button"
              type="submit"
              disabled={saving || employees.length === 0}
            >
              {saving ? "Creating..." : "Create and assign task"}
            </button>
          </form>
        </section>
      )}

      <section className="tasks-list-panel">
        <div className="tasks-list-heading">
          <div>
            <h2>Task directory</h2>
            <p>{visibleTasks.length} tasks displayed</p>
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <p className="tasks-empty">Loading tasks...</p>
        ) : visibleTasks.length === 0 ? (
          <p className="tasks-empty">No tasks found. Create your first task to get started.</p>
        ) : (
          <div className="tasks-table-wrap">
            <table className="tasks-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Assigned to</th>
                  <th>Priority</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Update status</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      {task.description && <small>{task.description}</small>}
                    </td>
                    <td>{employeeName(task.assigned_to_id)}</td>
                    <td>
                      <span className={`tasks-priority ${task.priority}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      {task.due_at
                        ? new Date(task.due_at).toLocaleString()
                        : "No deadline"}
                    </td>
                    <td>
                      <span className={`tasks-status ${task.status}`}>
                        {statusLabels[task.status]}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={`Update status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          void updateStatus(task.id, e.target.value as Task["status"])
                        }
                      >
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
