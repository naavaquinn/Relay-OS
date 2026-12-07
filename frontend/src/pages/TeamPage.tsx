import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { apiRequest } from "../services/api";

type Department = {
  id: string;
  name: string;
};

type Employee = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "employee" | "manager";
  is_active: boolean;
  employee_profile?: {
    department_id: string | null;
    job_title: string | null;
    skills: string[];
    max_active_tasks: number;
  } | null;
};

type EmployeeForm = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: "employee" | "manager";
  department_id: string;
  job_title: string;
  skills: string;
  max_active_tasks: number;
};

const emptyForm: EmployeeForm = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  role: "employee",
  department_id: "",
  job_title: "",
  skills: "",
  max_active_tasks: 10,
};

export default function TeamPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState<EmployeeForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [employeeData, departmentData] = await Promise.all([
        apiRequest<Employee[]>("/employees"),
        apiRequest<Department[]>("/departments"),
      ]);

      setEmployees(employeeData);
      setDepartments(departmentData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load team data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const departmentName = (id?: string | null) =>
    departments.find((department) => department.id === id)?.name ?? "Unassigned";

  const filteredEmployees = useMemo(() => {
    const term = search.trim().toLowerCase();

    return employees.filter((employee) => {
      const profile = employee.employee_profile;
      const matchesSearch = [
        employee.first_name,
        employee.last_name,
        employee.email,
        profile?.job_title ?? "",
        departmentName(profile?.department_id),
      ].some((value) => value.toLowerCase().includes(term));

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && employee.is_active) ||
        (filter === "inactive" && !employee.is_active) ||
        employee.role === filter;

      return matchesSearch && matchesFilter;
    });
  }, [employees, search, filter, departments]);

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
  };

  const openEditForm = (employee: Employee) => {
    const profile = employee.employee_profile;

    setForm({
      first_name: employee.first_name,
      last_name: employee.last_name,
      email: employee.email,
      password: "",
      role: employee.role,
      department_id: profile?.department_id ?? "",
      job_title: profile?.job_title ?? "",
      skills: profile?.skills?.join(", ") ?? "",
      max_active_tasks: profile?.max_active_tasks ?? 10,
    });

    setEditingId(employee.id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      role: form.role,
      department_id: form.department_id || null,
      job_title: form.job_title.trim() || null,
      skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      max_active_tasks: Number(form.max_active_tasks),
    };

    try {
      if (editingId) {
        await apiRequest(`/employees/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/employees", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            email: form.email.trim(),
            password: form.password,
          }),
        });
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save employee.");
    } finally {
      setSaving(false);
    }
  };

  const deactivateEmployee = async (employee: Employee) => {
    if (!window.confirm(`Deactivate ${employee.first_name} ${employee.last_name}?`)) {
      return;
    }

    setError("");

    try {
      await apiRequest(`/employees/${employee.id}/deactivate`, {
        method: "POST",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not deactivate employee.");
    }
  };

  const activeCount = employees.filter((employee) => employee.is_active).length;
  const managerCount = employees.filter((employee) => employee.role === "manager").length;

  return (
    <main className="team-page">
      <div className="team-heading">
        <div>
          <span className="eyebrow">PEOPLE & ORGANISATION</span>
          <h1>Team management</h1>
          <p>Manage your people, responsibilities and operational capacity.</p>
        </div>
        <button className="team-primary-button" onClick={openCreateForm}>
          + Add team member
        </button>
      </div>

      <section className="team-stats">
        <article className="team-stat-card">
          <span>Total team members</span>
          <strong>{employees.length}</strong>
        </article>
        <article className="team-stat-card">
          <span>Active members</span>
          <strong>{activeCount}</strong>
        </article>
        <article className="team-stat-card">
          <span>Managers</span>
          <strong>{managerCount}</strong>
        </article>
        <article className="team-stat-card">
          <span>Departments</span>
          <strong>{departments.length}</strong>
        </article>
      </section>

      {error && <div className="team-error">{error}</div>}

      {showForm && (
        <section className="team-form-panel">
          <div className="team-form-heading">
            <div>
              <h2>{editingId ? "Edit team member" : "Add a team member"}</h2>
              <p>
                {editingId
                  ? "Update this person's role and operational details."
                  : "Create an employee account in your organisation."}
              </p>
            </div>
            <button className="team-close-button" onClick={() => setShowForm(false)}>
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="team-form-grid">
              <label>
                First name
                <input
                  required
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                />
              </label>
              <label>
                Last name
                <input
                  required
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                />
              </label>

              {!editingId && (
                <>
                  <label>
                    Email address
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </label>
                  <label>
                    Temporary password
                    <input
                      type="password"
                      required
                      minLength={12}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="At least 12 characters"
                    />
                  </label>
                </>
              )}

              <label>
                Role
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value as EmployeeForm["role"] })
                  }
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                </select>
              </label>

              <label>
                Department
                <select
                  value={form.department_id}
                  onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Job title
                <input
                  value={form.job_title}
                  onChange={(e) => setForm({ ...form, job_title: e.target.value })}
                  placeholder="e.g. Operations specialist"
                />
              </label>

              <label>
                Maximum active tasks
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={form.max_active_tasks}
                  onChange={(e) =>
                    setForm({ ...form, max_active_tasks: Number(e.target.value) })
                  }
                />
              </label>

              <label className="team-full-width">
                Skills
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="Customer support, reporting, scheduling"
                />
                <small>Separate skills with commas.</small>
              </label>
            </div>

            <div className="team-form-actions">
              <button
                type="button"
                className="team-secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button className="team-primary-button" type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Save changes" : "Create team member"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="team-directory">
        <div className="team-directory-heading">
          <div>
            <h2>Team directory</h2>
            <p>{filteredEmployees.length} members found</p>
          </div>
          <div className="team-filters">
            <input
              aria-label="Search team"
              placeholder="Search people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All members</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="manager">Managers</option>
              <option value="employee">Employees</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="team-empty">Loading team members...</p>
        ) : filteredEmployees.length === 0 ? (
          <p className="team-empty">No team members found. Add your first team member to get started.</p>
        ) : (
          <div className="team-table-wrap">
            <table className="team-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Department</th>
                  <th>Job title</th>
                  <th>Role</th>
                  <th>Task capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => {
                  const profile = employee.employee_profile;

                  return (
                    <tr key={employee.id}>
                      <td>
                        <div className="team-member">
                          <span className="team-avatar">
                            {employee.first_name[0]}{employee.last_name[0]}
                          </span>
                          <div>
                            <strong>{employee.first_name} {employee.last_name}</strong>
                            <small>{employee.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{departmentName(profile?.department_id)}</td>
                      <td>{profile?.job_title || "Not specified"}</td>
                      <td><span className="team-role">{employee.role}</span></td>
                      <td>{profile?.max_active_tasks ?? 10} tasks</td>
                      <td>
                        <span className={employee.is_active ? "team-status active" : "team-status inactive"}>
                          {employee.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="team-row-actions">
                          <button onClick={() => openEditForm(employee)}>Edit</button>
                          {employee.is_active && (
                            <button
                              className="team-deactivate"
                              onClick={() => void deactivateEmployee(employee)}
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
