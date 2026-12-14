import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Terminal,
  LayoutDashboard,
  Mail,
  MailOpen,
  Code2,
  Layers,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  FileText,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  RefreshCw
} from 'lucide-react'

import AdminMessages from './AdminMessages'

import {
  getMessageStats,
  getRecentMessages
} from '../services/messageService'

import type {
  ContactMessage,
  MessageStats
} from '../services/messageService'

import '../styles/AdminDashboard.css'

// ==========================================
// SIDEBAR MENU
// ==========================================

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Messages', icon: Mail },
  { name: 'Projects', icon: Code2 },
  { name: 'Skills', icon: Layers },
  { name: 'Experience', icon: BriefcaseBusiness },
  { name: 'Education', icon: GraduationCap },
  { name: 'Certificates', icon: Award },
  { name: 'Resume', icon: FileText },
  { name: 'Settings', icon: Settings }
]

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function AdminDashboard() {

  const navigate = useNavigate()

  const [activePage, setActivePage] =
    useState('Dashboard')

  const [sidebarOpen, setSidebarOpen] =
    useState(false)

  const [apiStatus, setApiStatus] =
    useState('CHECKING')

  const [authenticated, setAuthenticated] =
    useState(false)

  const [currentTime, setCurrentTime] =
    useState(new Date())

  const [messageStats, setMessageStats] =
    useState<MessageStats | null>(null)

  const [recentMessages, setRecentMessages] =
    useState<ContactMessage[]>([])

  const [messagesLoading, setMessagesLoading] =
    useState(true)

  const [messagesError, setMessagesError] =
    useState('')

  const [refreshKey, setRefreshKey] =
    useState(0)

  const adminName =
    sessionStorage.getItem('adminName') || 'Admin'

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {

    sessionStorage.removeItem('adminToken')
    sessionStorage.removeItem('adminName')

    navigate('/admin', { replace: true })
  }

  // ==========================================
  // LIVE CLOCK
  // ==========================================

  useEffect(() => {

    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)

  }, [])

  // ==========================================
  // VERIFY ADMIN AUTHENTICATION
  // ==========================================

  useEffect(() => {

    const controller = new AbortController()

    const checkAuthentication = async () => {

      const token =
        sessionStorage.getItem('adminToken')

      if (!token) {

        navigate('/admin', { replace: true })
        return
      }

      try {

        const response = await fetch(
          'http://localhost:8080/api/admin/dashboard',
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        )

        if (controller.signal.aborted) return

        if (
          response.status === 401 ||
          response.status === 403
        ) {

          sessionStorage.removeItem('adminToken')
          sessionStorage.removeItem('adminName')

          navigate('/admin', { replace: true })
          return
        }

        if (!response.ok) {
          throw new Error('API unavailable')
        }

        setAuthenticated(true)
        setApiStatus('ONLINE')

      } catch {

        if (!controller.signal.aborted) {

          setApiStatus('OFFLINE')
          setAuthenticated(false)
        }
      }
    }

    checkAuthentication()

    return () => controller.abort()

  }, [navigate])

  // ==========================================
  // FETCH DASHBOARD DATA
  // ==========================================

  useEffect(() => {

    if (
      !authenticated ||
      activePage !== 'Dashboard'
    ) {
      return
    }

    let cancelled = false

    const loadDashboardData = async () => {

      setMessagesLoading(true)
      setMessagesError('')

      try {

        const [statsData, messagesData] =
          await Promise.all([
            getMessageStats(),
            getRecentMessages()
          ])

        if (!cancelled) {

          setMessageStats(statsData)
          setRecentMessages(messagesData)
          setApiStatus('ONLINE')
        }

      } catch {

        if (!cancelled) {

          setMessageStats(null)
          setRecentMessages([])

          setMessagesError(
            'Unable to load message data.'
          )
        }

      } finally {

        if (!cancelled) {
          setMessagesLoading(false)
        }
      }
    }

    loadDashboardData()

    return () => {
      cancelled = true
    }

  }, [authenticated, activePage, refreshKey])

  // ==========================================
  // REFRESH DASHBOARD
  // ==========================================

  const handleRefresh = () => {

    setRefreshKey(previous => previous + 1)
  }

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const messageDataStatus = messagesLoading
    ? 'Loading...'
    : messagesError
    ? 'Data unavailable'
    : 'Fetched from database'

  const stats = [
    {
      title: 'Total Messages',
      value: messageStats?.totalMessages ?? '—',
      icon: Mail,
      color: 'green',
      description: messageDataStatus
    },
    {
      title: 'Unread Messages',
      value: messageStats?.unreadMessages ?? '—',
      icon: MailOpen,
      color: 'amber',
      description: messageDataStatus
    },
    {
      title: 'Total Projects',
      value: '—',
      icon: Code2,
      color: 'green',
      description: 'Awaiting data integration'
    },
    {
      title: 'Total Visitors',
      value: '—',
      icon: Users,
      color: 'green',
      description: 'Awaiting data integration'
    }
  ]

  // ==========================================
  // MAIN DASHBOARD UI
  // ==========================================

  return (

    <div className="terminal-dashboard">

      {/* SIDEBAR */}

      <aside
        className={`terminal-sidebar ${
          sidebarOpen ? 'sidebar-open' : ''
        }`}
      >

        {/* BRAND */}

        <div className="terminal-brand">

          <Terminal size={32} />

          <div>

            <h2>ARVIND.RAI</h2>

            <p>PORTFOLIO :: ADMIN</p>

          </div>

          <button
            className="terminal-close-menu"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >

            <X size={22} />

          </button>

        </div>

        {/* SIDEBAR NAVIGATION */}

        <nav className="terminal-navigation">

          {menuItems.map((item) => {

            const Icon = item.icon

            return (

              <button
                key={item.name}
                className={`terminal-nav-item ${
                  activePage === item.name
                    ? 'active'
                    : ''
                }`}
                onClick={() => {

                  setActivePage(item.name)
                  setSidebarOpen(false)

                }}
              >

                <Icon size={21} />

                <span>
                  {item.name.toUpperCase()}
                </span>

              </button>

            )
          })}

        </nav>

        {/* SYSTEM STATUS */}

        <div className="terminal-system-status">

          <h4>● SYSTEM STATUS</h4>

          <p>

            API :

            <span
              className={
                apiStatus === 'ONLINE'
                  ? 'status-online'
                  : 'status-pending'
              }
            >

              {apiStatus}

            </span>

          </p>

          <p>

            DB :

            <span
              className={
                messageStats && !messagesError
                  ? 'status-online'
                  : 'status-pending'
              }
            >

              {messageStats && !messagesError
                ? 'CONNECTED'
                : 'UNVERIFIED'}

            </span>

          </p>

          <p>

            MAIL :

            <span className="status-pending">
              UNVERIFIED
            </span>

          </p>

        </div>

        {/* LOGOUT BUTTON */}

        <button
          className="terminal-logout"
          onClick={handleLogout}
        >

          <LogOut size={20} />

          LOGOUT

        </button>

      </aside>

      {/* MAIN DASHBOARD */}

      <div className="terminal-dashboard-main">

        {/* TOP HEADER */}

        <header className="terminal-dashboard-header">

          <button
            className="terminal-mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >

            <Menu size={24} />

          </button>

          <div className="terminal-path">

            C:\portfolio\admin&gt;

            <span>
              {activePage.toLowerCase()}
            </span>

          </div>

          <div className="terminal-admin-profile">

            <span>[ ADMIN ]</span>

            {adminName.toUpperCase()}

          </div>

        </header>

        {/* MAIN CONTENT */}

        <main className="terminal-dashboard-content">

          {!authenticated ? (

            <div className="terminal-module-panel">

              <h2>

                {apiStatus === 'CHECKING'
                  ? '> Verifying admin session...'
                  : '[ERROR] Backend unavailable'}

              </h2>

              <p>

                {apiStatus === 'CHECKING'
                  ? 'Please wait.'
                  : 'Start the backend and refresh this page.'}

              </p>

            </div>

          ) : activePage === 'Dashboard' ? (

            <>

              {/* WELCOME PANEL */}

              <section className="terminal-welcome">

                <div>

                  <h1>

                    <span>&gt; Welcome, </span>

                    {adminName}

                  </h1>

                  <p>

                    // Manage your portfolio website
                    content from here.

                  </p>

                </div>

                <div className="terminal-running">

                  PORTFOLIO v1.0.0 ● RUNNING

                </div>

              </section>

              {/* STATISTICS CARDS */}

              <div className="terminal-stats-grid">

                {stats.map((stat) => {

                  const Icon = stat.icon

                  return (

                    <div
                      className={`terminal-stat-card ${
                        stat.color
                      }`}
                      key={stat.title}
                    >

                      <div className="terminal-stat-title">

                        <Icon size={25} />

                        {stat.title}

                      </div>

                      <h2>{stat.value}</h2>

                      <p>{stat.description}</p>

                    </div>

                  )
                })}

              </div>

              {/* RECENT MESSAGES */}

              <section className="terminal-recent-messages">

                <div className="terminal-section-header">

                  <h2>&gt; Recent Messages</h2>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap'
                    }}
                  >

                    <button
                      onClick={handleRefresh}
                      disabled={messagesLoading}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >

                      <RefreshCw size={15} />

                      {messagesLoading
                        ? '[ LOADING ]'
                        : '[ REFRESH ]'}

                    </button>

                    <button
                      onClick={() =>
                        setActivePage('Messages')
                      }
                    >

                      [ VIEW ALL ]

                    </button>

                  </div>

                </div>

                <div className="terminal-table-wrapper">

                  <table className="terminal-message-table">

                    <thead>

                      <tr>

                        <th>#</th>
                        <th>NAME</th>
                        <th>SUBJECT</th>
                        <th>EMAIL</th>
                        <th>RECEIVED</th>
                        <th>STATUS</th>

                      </tr>

                    </thead>

                    <tbody>

                      {messagesLoading ? (

                        <tr>

                          <td
                            colSpan={6}
                            className="terminal-empty-state"
                          >

                            [INFO] Loading messages...

                          </td>

                        </tr>

                      ) : messagesError ? (

                        <tr>

                          <td
                            colSpan={6}
                            className="terminal-empty-state"
                          >

                            [ERROR] {messagesError}

                          </td>

                        </tr>

                      ) : recentMessages.length === 0 ? (

                        <tr>

                          <td
                            colSpan={6}
                            className="terminal-empty-state"
                          >

                            [INFO] No messages found.

                          </td>

                        </tr>

                      ) : (

                        recentMessages.map((message) => (

                          <tr key={message.id}>

                            <td>{message.id}</td>

                            <td>{message.name}</td>

                            <td>{message.subject}</td>

                            <td>{message.email}</td>

                            <td>

                              {new Date(
                                message.createdAt
                              ).toLocaleString('en-IN')}

                            </td>

                            <td>

                              <span
                                className={
                                  message.read
                                    ? 'status-online'
                                    : 'status-pending'
                                }
                              >

                                {message.read
                                  ? 'READ'
                                  : 'UNREAD'}

                              </span>

                            </td>

                          </tr>

                        ))

                      )}

                    </tbody>

                  </table>

                </div>

              </section>

            </>

          ) : activePage === 'Messages' ? (

            /* MESSAGES MANAGEMENT PAGE */

            <AdminMessages />

          ) : (

            /* OTHER MANAGEMENT MODULES */

            <section className="terminal-module-panel">

              <h2>&gt; {activePage} Management</h2>

              <p>

                [INFO] Module under development...

              </p>

              <span className="terminal-dashboard-cursor">

                _

              </span>

            </section>

          )}

        </main>

        {/* BOTTOM STATUS BAR */}

        <footer className="terminal-dashboard-footer">

          <div>

            C:\portfolio\admin&gt;

            <span className="terminal-dashboard-cursor">

              _

            </span>

          </div>

          <div className="terminal-footer-status">

            <span>

              {currentTime.toLocaleString('en-IN')}

            </span>

            <span
              className={
                apiStatus === 'ONLINE'
                  ? 'status-online'
                  : 'status-pending'
              }
            >

              ● API {apiStatus}

            </span>

          </div>

        </footer>

      </div>

    </div>

  )
}

export default AdminDashboard