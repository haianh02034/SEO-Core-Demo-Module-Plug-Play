import { format, formatDistance, parseISO, isToday, isYesterday } from 'date-fns'

// Date formatting
export const formatDate = (date: string | Date, formatStr: string = 'MMM d, yyyy'): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, formatStr)
}

export const formatMessageTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date

  if (isToday(dateObj)) {
    return format(dateObj, 'HH:mm')
  } else if (isYesterday(dateObj)) {
    return 'Yesterday'
  } else {
    return format(dateObj, 'MMM d')
  }
}

export const formatLastSeen = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return formatDistance(dateObj, new Date(), { addSuffix: true })
}

// Text formatting
export const truncateText = (text: string, maxLength: number = 100): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}

export const capitalizeFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export const formatUserName = (user: { first_name: string; last_name: string }): string => {
  return `${user.first_name} ${user.last_name}`
}

export const formatInitials = (user: { first_name: string; last_name: string }): string => {
  return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase()
}

// File size formatting
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// User status formatting
export const formatUserStatus = (status: 'online' | 'offline' | 'away'): string => {
  switch (status) {
    case 'online':
      return 'Online'
    case 'offline':
      return 'Offline'
    case 'away':
      return 'Away'
    default:
      return 'Unknown'
  }
}

// Validation error formatting
export const formatValidationErrors = (errors: Record<string, string[]>): string[] => {
  return Object.entries(errors).flatMap(([field, messages]) =>
    messages.map((message) => `${capitalizeFirst(field.replace('_', ' '))}: ${message}`)
  )
}

// URL formatting
export const ensureHttps = (url: string): string => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return 'https://' + url
}

// Phone number formatting (basic)
export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '')
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/)
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`
  }
  return phone
}

// ID formatting
export const formatSessionId = (id: string): string => {
  // Show last 8 characters for session IDs
  return id.slice(-8)
}

export const formatUserId = (id: number): string => {
  return `#${id.toString().padStart(6, '0')}`
}

// Search highlighting
export const highlightSearchTerm = (
  text: string,
  searchTerm: string
): {
  highlighted: boolean
  text: string
} => {
  if (!searchTerm) {
    return { highlighted: false, text }
  }

  const regex = new RegExp(`(${searchTerm})`, 'gi')
  const parts = text.split(regex)

  return {
    highlighted: regex.test(text),
    text: parts.map((part, index) => (regex.test(part) ? `<mark>${part}</mark>` : part)).join(''),
  }
}

// Data normalization
export const normalizeEmail = (email: string): string => {
  return email.toLowerCase().trim()
}

export const normalizeUsername = (username: string): string => {
  return username.toLowerCase().trim()
}
