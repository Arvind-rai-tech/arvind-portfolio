import { useEffect, useState, useCallback } from 'react'

import {
  Mail,
  MailOpen,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  X,
  CheckCircle,
  AlertCircle,
  Inbox
} from 'lucide-react'

import {
  getAllMessages,
  markAsRead,
  markAsUnread,
  deleteMessage
} from '../services/messageService'

import type {
  ContactMessage
} from '../services/messageService'

import '../styles/AdminMessages.css'

type MessageFilter = 'all' | 'read' | 'unread'

function AdminMessages() {

  // ==========================================
  // STATES
  // ==========================================

  const [messages, setMessages] =
    useState<ContactMessage[]>([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState('')

  const [search, setSearch] =
    useState('')

  const [filter, setFilter] =
    useState<MessageFilter>('all')

  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessage | null>(null)

  const [deleteTarget, setDeleteTarget] =
    useState<ContactMessage | null>(null)

  const [actionLoading, setActionLoading] =
    useState(false)

  // ==========================================
  // FETCH ALL MESSAGES
  // ==========================================

  const loadMessages = useCallback(async () => {

    setLoading(true)
    setError('')

    try {

      const data = await getAllMessages()

      setMessages(data)

    } catch {

      setError('Unable to fetch messages from server.')

    } finally {

      setLoading(false)
    }

  }, [])

  useEffect(() => {

    loadMessages()

  }, [loadMessages])

  // ==========================================
  // AUTO CLEAR SUCCESS MESSAGE
  // ==========================================

  useEffect(() => {

    if (!success) return

    const timer = setTimeout(() => {

      setSuccess('')

    }, 4000)

    return () => clearTimeout(timer)

  }, [success])

  // ==========================================
  // MESSAGE COUNTS
  // ==========================================

  const totalMessages = messages.length

  const unreadMessages = messages.filter(
    message => !message.read
  ).length

  const readMessages =
    totalMessages - unreadMessages

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredMessages = messages.filter(
    message => {

      const query = search.trim().toLowerCase()

      const matchesSearch =
        message.name.toLowerCase().includes(query) ||
        message.email.toLowerCase().includes(query) ||
        message.subject.toLowerCase().includes(query) ||
        message.message.toLowerCase().includes(query)

      const matchesFilter =
        filter === 'all' ||
        (filter === 'read' && message.read) ||
        (filter === 'unread' && !message.read)

      return matchesSearch && matchesFilter
    }
  )

  // ==========================================
  // UPDATE LOCAL MESSAGE
  // ==========================================

  const updateLocalMessage = (
    updatedMessage: ContactMessage
  ) => {

    setMessages(previous =>
      previous.map(message =>
        message.id === updatedMessage.id
          ? updatedMessage
          : message
      )
    )

    setSelectedMessage(previous =>
      previous?.id === updatedMessage.id
        ? updatedMessage
        : previous
    )
  }

  // ==========================================
  // VIEW MESSAGE
  // ==========================================

  const handleViewMessage = async (
    message: ContactMessage
  ) => {

    setSelectedMessage(message)
    setError('')

    if (message.read) return

    setActionLoading(true)

    try {

      const updatedMessage =
        await markAsRead(message.id)

      updateLocalMessage(updatedMessage)

    } catch {

      setError('Unable to mark message as read.')

    } finally {

      setActionLoading(false)
    }
  }

  // ==========================================
  // MARK READ / UNREAD
  // ==========================================

  const handleToggleRead = async (
    message: ContactMessage
  ) => {

    setActionLoading(true)
    setError('')
    setSuccess('')

    try {

      const updatedMessage = message.read
        ? await markAsUnread(message.id)
        : await markAsRead(message.id)

      updateLocalMessage(updatedMessage)

      setSuccess(
        updatedMessage.read
          ? 'Message marked as read.'
          : 'Message marked as unread.'
      )

    } catch {

      setError('Unable to update message status.')

    } finally {

      setActionLoading(false)
    }
  }

  // ==========================================
  // DELETE MESSAGE
  // ==========================================

  const handleDeleteMessage = async () => {

    if (!deleteTarget) return

    setActionLoading(true)
    setError('')
    setSuccess('')

    try {

      await deleteMessage(deleteTarget.id)

      setMessages(previous =>
        previous.filter(
          message => message.id !== deleteTarget.id
        )
      )

      setSelectedMessage(previous =>
        previous?.id === deleteTarget.id
          ? null
          : previous
      )

      setDeleteTarget(null)

      setSuccess('Message deleted successfully.')

    } catch {

      setError('Unable to delete message.')

    } finally {

      setActionLoading(false)
    }
  }

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date: string) => {

    return new Date(date).toLocaleString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    )
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (

    <div className="terminal-messages-page">

      {/* PAGE HEADER */}

      <section className="messages-page-header">

        <div>

          <h1>

            <Mail size={28} />

            &gt; Messages Management

          </h1>

          <p>
            // View and manage portfolio inquiries.
          </p>

        </div>

        <button
          className="messages-refresh-button"
          onClick={loadMessages}
          disabled={loading || actionLoading}
        >

          <RefreshCw size={17} />

          {loading ? 'LOADING...' : 'REFRESH'}

        </button>

      </section>

      {/* MESSAGE STATISTICS */}

      <div className="messages-stats-grid">

        <div className="messages-stat-box">

          <Mail size={25} />

          <div>

            <p>TOTAL MESSAGES</p>

            <h2>
              {loading || error ? '—' : totalMessages}
            </h2>

          </div>

        </div>

        <div className="messages-stat-box unread">

          <Inbox size={25} />

          <div>

            <p>UNREAD MESSAGES</p>

            <h2>
              {loading || error ? '—' : unreadMessages}
            </h2>

          </div>

        </div>

        <div className="messages-stat-box">

          <MailOpen size={25} />

          <div>

            <p>READ MESSAGES</p>

            <h2>
              {loading || error ? '—' : readMessages}
            </h2>

          </div>

        </div>

      </div>

      {/* SUCCESS NOTIFICATION */}

      {success && (

        <div
          className="messages-success-alert"
          role="status"
        >

          <CheckCircle size={19} />

          <span>[SUCCESS] {success}</span>

        </div>

      )}

      {/* ERROR NOTIFICATION */}

      {error && (

        <div
          className="messages-error-alert"
          role="alert"
        >

          <AlertCircle size={19} />

          <span>[ERROR] {error}</span>

          <button
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >

            <X size={17} />

          </button>

        </div>

      )}

      {/* MESSAGES PANEL */}

      <section className="messages-management-panel">

        {/* SEARCH AND FILTER */}

        <div className="messages-toolbar">

          <div className="messages-search">

            <Search size={19} />

            <input
              type="search"
              placeholder="Search messages..."
              aria-label="Search messages"
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="messages-filter-buttons">

            <button
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >

              ALL ({totalMessages})

            </button>

            <button
              className={filter === 'unread' ? 'active' : ''}
              onClick={() => setFilter('unread')}
            >

              UNREAD ({unreadMessages})

            </button>

            <button
              className={filter === 'read' ? 'active' : ''}
              onClick={() => setFilter('read')}
            >

              READ ({readMessages})

            </button>

          </div>

        </div>

        {/* MESSAGES TABLE */}

        <div className="messages-table-wrapper">

          <table className="messages-table">

            <thead>

              <tr>

                <th>ID</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>SUBJECT</th>
                <th>RECEIVED</th>
                <th>STATUS</th>
                <th>MAIL</th>
                <th>ACTIONS</th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>

                  <td
                    colSpan={8}
                    className="messages-empty-state"
                  >

                    [INFO] Fetching messages...

                  </td>

                </tr>

              ) : filteredMessages.length === 0 ? (

                <tr>

                  <td
                    colSpan={8}
                    className="messages-empty-state"
                  >

                    <Inbox size={35} />

                    <p>
                      {error
                        ? '[ERROR] Message data unavailable.'
                        : '[INFO] No messages found.'}
                    </p>

                  </td>

                </tr>

              ) : (

                filteredMessages.map(message => (

                  <tr
                    key={message.id}
                    className={
                      !message.read ? 'unread-row' : ''
                    }
                  >

                    <td>#{message.id}</td>

                    <td>{message.name}</td>

                    <td>{message.email}</td>

                    <td>{message.subject}</td>

                    <td>
                      {formatDate(message.createdAt)}
                    </td>

                    <td>

                      <span
                        className={`message-status ${
                          message.read ? 'read' : 'unread'
                        }`}
                      >

                        {message.read ? 'READ' : 'UNREAD'}

                      </span>

                    </td>

                    <td>

                      <span
                        className={
                          message.emailSent
                            ? 'mail-sent'
                            : 'mail-failed'
                        }
                      >

                        {message.emailSent
                          ? 'SENT'
                          : 'NOT SENT'}

                      </span>

                    </td>

                    <td>

                      <div className="message-actions">

                        <button
                          className="message-view-button"
                          title="View message"
                          aria-label="View message"
                          disabled={actionLoading}
                          onClick={() =>
                            handleViewMessage(message)
                          }
                        >

                          <Eye size={17} />

                        </button>

                        <button
                          className="message-read-button"
                          title={
                            message.read
                              ? 'Mark as unread'
                              : 'Mark as read'
                          }
                          aria-label={
                            message.read
                              ? 'Mark as unread'
                              : 'Mark as read'
                          }
                          disabled={actionLoading}
                          onClick={() =>
                            handleToggleRead(message)
                          }
                        >

                          {message.read
                            ? <Mail size={17} />
                            : <MailOpen size={17} />}

                        </button>

                        <button
                          className="message-delete-button"
                          title="Delete message"
                          aria-label="Delete message"
                          disabled={actionLoading}
                          onClick={() =>
                            setDeleteTarget(message)
                          }
                        >

                          <Trash2 size={17} />

                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

        {/* TABLE FOOTER */}

        <div className="messages-table-footer">

          Showing {filteredMessages.length} of{' '}
          {totalMessages} messages

        </div>

      </section>

      {/* ======================================
          VIEW MESSAGE MODAL
      ====================================== */}

      {selectedMessage && (

        <div className="messages-modal-overlay">

          <div
            className="messages-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-details-title"
          >

            <div className="messages-modal-header">

              <h2 id="message-details-title">

                &gt; Message Details

              </h2>

              <button
                aria-label="Close message"
                disabled={actionLoading}
                onClick={() =>
                  setSelectedMessage(null)
                }
              >

                <X size={23} />

              </button>

            </div>

            <div className="messages-modal-body">

              <div className="message-detail-row">

                <span>MESSAGE ID</span>

                <strong>#{selectedMessage.id}</strong>

              </div>

              <div className="message-detail-row">

                <span>FROM</span>

                <strong>{selectedMessage.name}</strong>

              </div>

              <div className="message-detail-row">

                <span>EMAIL</span>

                <strong>{selectedMessage.email}</strong>

              </div>

              <div className="message-detail-row">

                <span>SUBJECT</span>

                <strong>{selectedMessage.subject}</strong>

              </div>

              <div className="message-detail-row">

                <span>RECEIVED</span>

                <strong>

                  {formatDate(selectedMessage.createdAt)}

                </strong>

              </div>

              <div className="message-detail-row">

                <span>STATUS</span>

                <strong
                  className={
                    selectedMessage.read
                      ? 'mail-sent'
                      : 'mail-failed'
                  }
                >

                  {selectedMessage.read
                    ? 'READ'
                    : 'UNREAD'}

                </strong>

              </div>

              <div className="message-detail-row">

                <span>EMAIL STATUS</span>

                <strong
                  className={
                    selectedMessage.emailSent
                      ? 'mail-sent'
                      : 'mail-failed'
                  }
                >

                  {selectedMessage.emailSent
                    ? 'SENT'
                    : 'NOT SENT'}

                </strong>

              </div>

              <div className="message-full-content">

                <h3>&gt; MESSAGE CONTENT</h3>

                <p>{selectedMessage.message}</p>

              </div>

              {error && (

                <p role="alert" className="mail-failed">
                  [ERROR] {error}
                </p>

              )}

            </div>

            <div className="messages-modal-footer">

              <a
                className="message-reply-button"
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.subject}`
                )}`}
              >

                <Mail size={17} />

                REPLY VIA EMAIL

              </a>

              <button
                className="message-toggle-button"
                disabled={actionLoading}
                onClick={() =>
                  handleToggleRead(selectedMessage)
                }
              >

                {selectedMessage.read
                  ? 'MARK UNREAD'
                  : 'MARK READ'}

              </button>

              <button
                className="message-close-button"
                disabled={actionLoading}
                onClick={() =>
                  setSelectedMessage(null)
                }
              >

                CLOSE

              </button>

            </div>

          </div>

        </div>

      )}

      {/* ======================================
          DELETE CONFIRMATION MODAL
      ====================================== */}

      {deleteTarget && (

        <div className="messages-modal-overlay">

          <div
            className="messages-modal delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-message-title"
          >

            <div className="messages-modal-header">

              <h2 id="delete-message-title">

                <AlertCircle size={23} />

                DELETE MESSAGE

              </h2>

            </div>

            <div className="messages-modal-body">

              <p>
                Are you sure you want to delete this message?
              </p>

              <div className="delete-message-preview">

                <strong>{deleteTarget.name}</strong>

                <p>{deleteTarget.subject}</p>

              </div>

              <p className="delete-warning">

                [WARNING] This action is permanent
                and cannot be undone.

              </p>

              {error && (

                <p role="alert" className="mail-failed">
                  [ERROR] {error}
                </p>

              )}

            </div>

            <div className="messages-modal-footer">

              <button
                className="message-close-button"
                disabled={actionLoading}
                onClick={() => setDeleteTarget(null)}
              >

                CANCEL

              </button>

              <button
                className="message-confirm-delete"
                disabled={actionLoading}
                onClick={handleDeleteMessage}
              >

                <Trash2 size={17} />

                {actionLoading
                  ? 'DELETING...'
                  : 'CONFIRM DELETE'}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )
}

export default AdminMessages