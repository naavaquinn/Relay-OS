import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { apiRequest } from '../services/api'

type Customer = {
  id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  notes: string | null
  is_active: boolean
  created_at: string
}

type CustomerForm = {
  name: string
  email: string
  phone: string
  company: string
  notes: string
}

const emptyForm: CustomerForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  notes: '',
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [form, setForm] = useState<CustomerForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest<Customer[]>('/customers')
      setCustomers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load customers')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCustomers()
  }, [loadCustomers])

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase()

    return customers.filter(customer =>
      [customer.name, customer.email, customer.company, customer.phone]
        .some(value => value?.toLowerCase().includes(term)),
    )
  }, [customers, search])

  function editCustomer(customer: Customer) {
    setEditingId(customer.id)
    setForm({
      name: customer.name,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      company: customer.company ?? '',
      notes: customer.notes ?? '',
    })
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      name: form.name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      company: form.company.trim() || null,
      notes: form.notes.trim() || null,
    }

    try {
      if (editingId) {
        await apiRequest<Customer>(`/customers/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      } else {
        await apiRequest<Customer>('/customers', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }

      closeForm()
      await loadCustomers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save customer')
    } finally {
      setSaving(false)
    }
  }

  async function deactivateCustomer(customer: Customer) {
    if (!window.confirm(`Deactivate ${customer.name}?`)) return

    setError('')

    try {
      await apiRequest<Customer>(
        `/customers/${customer.id}/deactivate`,
        { method: 'POST' },
      )
      await loadCustomers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not deactivate customer')
    }
  }

  const activeCount = customers.filter(customer => customer.is_active).length

  return (
    <main className="customer-page">
      <header className="customer-header">
        <div>
          <p className="customer-eyebrow">RELAYOS WORKSPACE</p>
          <h1>Customers</h1>
          <p>Manage your customer relationships and records.</p>
        </div>

        <button className="customer-primary" onClick={() => {
          closeForm()
          setShowForm(true)
        }}>
          + Add customer
        </button>
      </header>

      <section className="customer-stats">
        <article>
          <span>Total customers</span>
          <strong>{customers.length}</strong>
        </article>
        <article>
          <span>Active customers</span>
          <strong>{activeCount}</strong>
        </article>
        <article>
          <span>Inactive customers</span>
          <strong>{customers.length - activeCount}</strong>
        </article>
      </section>

      {error && <div className="customer-error">{error}</div>}

      {showForm && (
        <form className="customer-form" onSubmit={submitForm}>
          <div className="customer-form-heading">
            <h2>{editingId ? 'Edit customer' : 'New customer'}</h2>
            <button type="button" onClick={closeForm}>Cancel</button>
          </div>

          <div className="customer-form-grid">
            <label>
              Customer name *
              <input
                required
                maxLength={150}
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </label>

            <label>
              Phone
              <input
                maxLength={40}
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </label>

            <label>
              Company
              <input
                maxLength={150}
                value={form.company}
                onChange={e => setForm({ ...form, company: e.target.value })}
              />
            </label>

            <label className="customer-notes">
              Notes
              <textarea
                maxLength={5000}
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </div>

          <button className="customer-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create customer'}
          </button>
        </form>
      )}

      <section className="customer-table-card">
        <div className="customer-table-heading">
          <div>
            <h2>Customer directory</h2>
            <span>{filteredCustomers.length} records</span>
          </div>

          <input
            className="customer-search"
            placeholder="Search customers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="customer-empty">Loading customers...</p>
        ) : filteredCustomers.length === 0 ? (
          <p className="customer-empty">
            {search ? 'No matching customers found.' : 'No customers yet. Add your first customer.'}
          </p>
        ) : (
          <div className="customer-table-scroll">
            <table className="customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map(customer => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.name}</strong>
                      <small>{customer.email || 'No email provided'}</small>
                    </td>
                    <td>{customer.company || '—'}</td>
                    <td>{customer.phone || '—'}</td>
                    <td>
                      <span className={customer.is_active ? 'customer-status active' : 'customer-status inactive'}>
                        {customer.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="customer-actions">
                        <button onClick={() => editCustomer(customer)}>Edit</button>
                        {customer.is_active && (
                          <button
                            className="customer-deactivate"
                            onClick={() => void deactivateCustomer(customer)}
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
