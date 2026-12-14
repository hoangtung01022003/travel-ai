import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { isAdminUser, roleOf } from '../lib/auth/role.ts'

describe('xác định vai trò', () => {
  it('UT-13 nhận admin từ app_metadata', () => {
    assert.equal(isAdminUser({ app_metadata: { role: 'admin' } }), true)
  })
  it('UT-14 bỏ qua vai trò người dùng tự ghi vào user_metadata', () => {
    const user = { app_metadata: {}, user_metadata: { role: 'admin' } }
    assert.equal(roleOf(user), 'user')
  })
  it('UT-15 mặc định là user khi thiếu dữ liệu', () => {
    assert.equal(roleOf(null), 'user')
    assert.equal(roleOf({ app_metadata: { role: 'superadmin' } }), 'user')
  })
})
