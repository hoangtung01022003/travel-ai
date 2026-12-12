import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isAdminUser, roleOf } from '@/lib/auth/role'

/** Dùng trong server action: ném lỗi nếu người gọi không phải admin. */
export async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Chưa đăng nhập')
  if (!isAdminUser(user)) throw new Error('Không có quyền thực hiện thao tác này')
  return user
}

/** Dùng trong API route: trả về response lỗi nếu người gọi không phải admin, ngược lại trả null. */
export async function adminGuard(): Promise<NextResponse | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isAdminUser(user)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return null
}

/** Ghi vai trò vào app_metadata để proxy và RLS đọc được từ JWT. */
export async function syncRoleToAppMetadata(userId: string, role: string | null | undefined) {
  const admin = createAdminClient()
  const value = role === 'admin' ? 'admin' : 'user'
  const { data } = await admin.auth.admin.getUserById(userId)
  if (data?.user && roleOf(data.user) === value) return
  await admin.auth.admin.updateUserById(userId, { app_metadata: { role: value } })
}
