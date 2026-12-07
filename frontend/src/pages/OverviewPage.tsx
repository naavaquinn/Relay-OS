import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Bot,
  Building2,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  LayoutDashboard,
  MessageSquareText,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  Zap,
} from 'lucide-react'

import '../App.css'

const requests = [
  {
    id: 'REQ-2048',
    customer: 'Acme Solutions',
    subject: 'Customer onboarding automation',
    category: 'Onboarding',
    priority: 'High',
    status: 'In progress',
    initials: 'AS',
    color: 'blue',
  },
  {
    id: 'REQ-2047',
    customer: 'Northstar Digital',
    subject: 'Invoice discrepancy investigation',
    category: 'Finance',
    priority: 'Medium',
    status: 'Classified',
    initials: 'ND',
    color: 'turquoise',
  },
  {
    id: 'REQ-2046',
    customer: 'Vertex Consulting',
    subject: 'Access permissions request',
    category: 'IT Support',
    priority: 'Low',
    status: 'New',
    initials: 'VC',
    color: 'green',
  },
  {
    id: 'REQ-2045',
    customer: 'BrightPath Group',
    subject: 'Contract renewal review',
    category: 'Legal',
    priority: 'High',
    status: 'Awaiting approval',
    initials: 'BP',
    color: 'yellow',
  },
]

const activities = [
  {
    icon: CheckCircle2,
    color: 'green',
    title: 'Workflow completed',
    description: 'Customer onboarding · Acme Solutions',
    time: '12 minutes ago',
  },
  {
    icon: Bot,
    color: 'turquoise',
    title: 'AI classified a request',
    description: 'Invoice discrepancy · Finance',
    time: '28 minutes ago',
  },
  {
    icon: Users,
    color: 'blue',
    title: 'Task assigned to Sarah',
    description: 'Access permissions · IT Support',
    time: '46 minutes ago',
  },
  {
    icon: ShieldCheck,
    color: 'yellow',
    title: 'Approval requested',
    description: 'Contract renewal · Legal',
    time: '1 hour ago',
  },
]

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#">
          <div className="brand-icon">
            <Command size={25} strokeWidth={2.5} />
          </div>
          <div>
            <span className="brand-name">Relay<span>OS</span></span>
            <span className="brand-caption">OPERATIONS INTELLIGENCE</span>
          </div>
        </a>

        <div className="workspace-switcher">
          <div className="workspace-avatar">A</div>
          <div className="workspace-info">
            <strong>Acme Workspace</strong>
            <span>Business workspace</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <div className="nav-section">
          <span className="nav-label">WORKSPACE</span>
          <nav>
            <a className="nav-link active" href="/">
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </a>
            <a className="nav-link" href="/requests">
              <MessageSquareText size={18} />
              <span>Requests</span>
              <span className="nav-count">12</span>
            </a>
            <a className="nav-link" href="/workflows">
              <Workflow size={18} />
              <span>Workflows</span>
            </a>
            <a className="nav-link" href="/team">
              <Users size={18} />
              <span>Team</span>
            </a>
            <a className="nav-link" href="/customers">
              <Building2 size={18} />
              <span>Customers</span>
            </a>
          </nav>
        </div>

        <div className="nav-section">
          <span className="nav-label">INTELLIGENCE</span>
          <nav>
            <a className="nav-link" href="/ai-operations">
              <Bot size={18} />
              <span>AI Operations</span>
              <span className="ai-indicator" />
            </a>
            <a className="nav-link" href="/settings">
              <Activity size={18} />
              <span>Analytics</span>
            </a>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={17} /></div>
            <strong>Make work flow.</strong>
            <p>Your operations, connected and intelligent.</p>
            <button type="button" className="upgrade-button">
              Explore RelayOS <ArrowUpRight size={14} />
            </button>
          </div>

          <a className="nav-link" href="#">
            <CircleHelp size={18} />
            <span>Help & support</span>
          </a>
          <a className="nav-link" href="#">
            <Settings size={18} />
            <span>Settings</span>
          </a>

          <div className="profile">
            <div className="profile-avatar">JD</div>
            <div className="profile-info">
              <strong>Quinn</strong>
              <span>Administrator</span>
            </div>
            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Overview</strong>
          </div>

          <div className="topbar-actions">
            <button type="button" className="search-button">
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </button>
            <button type="button" className="icon-button notification-button" aria-label="Notifications">
              <Bell size={18} />
              <span />
            </button>
            <div className="topbar-divider" />
            <div className="today-label">Friday, December 5</div>
          </div>
        </header>

        <div className="dashboard">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR OPERATIONS AT A GLANCE</div>
              <h1>Good afternoon, Quinn<span>.</span></h1>
              <p>Here's what's happening across your business today.</p>
            </div>
            <button type="button" className="primary-button">
              <Plus size={17} /> New request
            </button>
          </section>

          <section className="insight-banner">
            <div className="insight-icon"><Sparkles size={19} /></div>
            <div className="insight-copy">
              <strong>Your operations are looking healthy.</strong>
              <span>Relay AI has processed 86 requests this week and identified 4 items that need attention.</span>
            </div>
            <button type="button" className="insight-link">View insights <ArrowUpRight size={15} /></button>
          </section>

          <section className="metrics-grid">
            <article className="metric-card">
              <div className="metric-top">
                <span>Total requests</span>
                <div className="metric-icon blue"><MessageSquareText size={18} /></div>
              </div>
              <div className="metric-value">248</div>
              <div className="metric-footer">
                <span className="trend positive"><ArrowUpRight size={14} /> 12.8%</span>
                <span>vs. last month</span>
              </div>
              <div className="mini-bars blue-bars">
                {[35, 52, 43, 68, 49, 78, 60, 90, 72, 100, 82, 95].map((height, index) => (
                  <i key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </article>

            <article className="metric-card">
              <div className="metric-top">
                <span>Active workflows</span>
                <div className="metric-icon turquoise"><Workflow size={18} /></div>
              </div>
              <div className="metric-value">36</div>
              <div className="metric-footer">
                <span className="trend positive"><ArrowUpRight size={14} /> 8.2%</span>
                <span>vs. last month</span>
              </div>
              <div className="mini-bars turquoise-bars">
                {[50, 40, 62, 55, 75, 58, 80, 68, 90, 76, 100, 88].map((height, index) => (
                  <i key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </article>

            <article className="metric-card">
              <div className="metric-top">
                <span>Pending approvals</span>
                <div className="metric-icon yellow"><Clock3 size={18} /></div>
              </div>
              <div className="metric-value">08</div>
              <div className="metric-footer">
                <span className="trend negative"><ArrowDownRight size={14} /> 3.4%</span>
                <span>vs. last month</span>
              </div>
              <div className="metric-note"><span className="yellow-dot" /> 3 require your attention</div>
            </article>

            <article className="metric-card">
              <div className="metric-top">
                <span>Automation rate</span>
                <div className="metric-icon green"><Zap size={18} /></div>
              </div>
              <div className="metric-value">74<span className="metric-unit">%</span></div>
              <div className="metric-footer">
                <span className="trend positive"><ArrowUpRight size={14} /> 6.1%</span>
                <span>vs. last month</span>
              </div>
              <div className="progress-track"><div className="progress-fill" /></div>
            </article>
          </section>

          <section className="content-grid">
            <article className="panel requests-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent requests</h2>
                  <p>Keep track of what's moving through your operations.</p>
                </div>
                <button type="button" className="text-button">View all <ArrowUpRight size={15} /></button>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>REQUEST</th>
                      <th>CATEGORY</th>
                      <th>PRIORITY</th>
                      <th>STATUS</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id}>
                        <td>
                          <div className="request-cell">
                            <div className={`customer-avatar ${request.color}`}>{request.initials}</div>
                            <div>
                              <strong>{request.subject}</strong>
                              <span>{request.id} · {request.customer}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className="category-label">{request.category}</span></td>
                        <td><span className={`priority ${request.priority.toLowerCase()}`}><i />{request.priority}</span></td>
                        <td><span className={`status ${request.status.toLowerCase().replaceAll(' ', '-')}`}>{request.status}</span></td>
                        <td><button type="button" className="row-menu" aria-label={`More options for ${request.id}`}><MoreHorizontal size={18} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span>Showing 4 of 248 requests</span>
                <button type="button" className="text-button">See all requests <ArrowUpRight size={14} /></button>
              </div>
            </article>

            <article className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h2>Live activity</h2>
                  <p>What's happening right now.</p>
                </div>
                <span className="activity-live"><i /> LIVE</span>
              </div>

              <div className="activity-list">
                {activities.map((activity, index) => {
                  const Icon = activity.icon
                  return (
                    <div className="activity-item" key={index}>
                      <div className={`activity-icon ${activity.color}`}><Icon size={16} /></div>
                      <div className="activity-copy">
                        <strong>{activity.title}</strong>
                        <span>{activity.description}</span>
                        <small>{activity.time}</small>
                      </div>
                    </div>
                  )
                })}
              </div>

              <button type="button" className="activity-footer">View activity log <ArrowUpRight size={14} /></button>
            </article>
          </section>

          <footer className="dashboard-footer">
            <span><span className="footer-status" /> All systems operational</span>
            <span>RelayOS <span className="footer-separator">·</span> Intelligent operations, connected.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
