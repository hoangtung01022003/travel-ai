// Vai trò chỉ đọc từ app_metadata: người dùng không tự sửa được phần này.

type WithAppMetadata = { app_metadata?: Record<string, unknown> | null } | null | undefined

export type AppRole = 'user' | 'admin'

export function roleOf(user: WithAppMetadata): AppRole {
  return user?.app_metadata?.role === 'admin' ? 'admin' : 'user'
}

export function isAdminUser(user: WithAppMetadata): boolean {
  return roleOf(user) === 'admin'
}
