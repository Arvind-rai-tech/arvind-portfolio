const API_URL =
  'http://localhost:8080/api/admin/messages'

// Contact message interface
export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
  read: boolean
  emailSent: boolean
}

// Message statistics interface
export interface MessageStats {
  totalMessages: number
  unreadMessages: number
  readMessages: number
}

// Common authenticated API request
async function apiRequest<T>(
  endpoint: string = '',
  method: string = 'GET'
): Promise<T> {

  const token = sessionStorage.getItem('adminToken')

  if (!token) {
    window.location.replace('/admin')
    throw new Error('Authentication required')
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  )

  // Invalid or expired session
  if (
    response.status === 401 ||
    response.status === 403
  ) {

    sessionStorage.removeItem('adminToken')
    sessionStorage.removeItem('adminName')

    window.location.replace('/admin')

    throw new Error('Session expired')
  }

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    )
  }

  return response.json() as Promise<T>
}

// Get all messages
export function getAllMessages() {

  return apiRequest<ContactMessage[]>()
}

// Get single message
export function getMessageById(id: number) {

  return apiRequest<ContactMessage>(`/${id}`)
}

// Get latest 5 messages
export function getRecentMessages() {

  return apiRequest<ContactMessage[]>('/recent')
}

// Get message statistics
export function getMessageStats() {

  return apiRequest<MessageStats>('/stats')
}

// Mark message as read
export function markAsRead(id: number) {

  return apiRequest<ContactMessage>(
    `/${id}/read`,
    'PATCH'
  )
}

// Mark message as unread
export function markAsUnread(id: number) {

  return apiRequest<ContactMessage>(
    `/${id}/unread`,
    'PATCH'
  )
}

// Delete message
export function deleteMessage(id: number) {

  return apiRequest<{
    success: boolean
    message: string
  }>(
    `/${id}`,
    'DELETE'
  )
}