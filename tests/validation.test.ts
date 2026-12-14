import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { loginSchema, registerSchema, resetPasswordSchema } from '../lib/schema/auth.ts'
import { profileSchema } from '../lib/schema/profile.ts'
import { generateItineraryInputSchema, aiItinerarySchema } from '../lib/schemas/ai-itinerary.schema.ts'
import { validatePassword } from '../lib/utils/validate-password.ts'

const ok = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success

const login = { email: 'khach@example.com', password: '123456' }
const register = { email: 'khach@example.com', full_name: 'Nguyễn Văn A', password: '123456', password_confirm: '123456' }
const profile = { email: 'khach@example.com', full_name: 'Nguyễn Văn A', phone: '0901234567' }
const planner = { destination: 'Đà Nẵng', days: 3, people: 2 }

describe('biểu mẫu đăng nhập, đăng ký, đặt lại mật khẩu', () => {
  it('UT-20 đăng nhập hợp lệ', () => assert.equal(ok(loginSchema, login), true))
  it('UT-21 từ chối email sai định dạng hoặc để trống', () => {
    for (const email of ['', 'abc', 'a@', 'a'.repeat(50) + '@x.vn']) {
      assert.equal(ok(loginSchema, { ...login, email }), false, email)
    }
  })
  it('UT-22 mật khẩu ở biên 6 và 50 ký tự', () => {
    assert.equal(ok(loginSchema, { ...login, password: '12345' }), false)
    assert.equal(ok(loginSchema, { ...login, password: 'a'.repeat(50) }), true)
    assert.equal(ok(loginSchema, { ...login, password: 'a'.repeat(51) }), false)
  })
  it('UT-23 đăng ký hợp lệ', () => assert.equal(ok(registerSchema, register), true))
  it('UT-24 từ chối mật khẩu xác nhận không khớp', () => {
    assert.equal(ok(registerSchema, { ...register, password_confirm: '654321' }), false)
    assert.equal(ok(resetPasswordSchema, { password: '123456', password_confirm: '654321' }), false)
  })
  it('UT-25 từ chối họ tên ngắn hơn 6 ký tự', () => {
    assert.equal(ok(registerSchema, { ...register, full_name: 'An' }), false)
  })
})

describe('hồ sơ cá nhân', () => {
  it('UT-26 hồ sơ hợp lệ', () => assert.equal(ok(profileSchema, profile), true))
  it('UT-27 từ chối số điện thoại sai định dạng', () => {
    for (const phone of ['', '901234567', '0901', '09012345678901', '09a1234567']) {
      assert.equal(ok(profileSchema, { ...profile, phone }), false, phone)
    }
  })
})

describe('đầu vào và đầu ra của AI Planner', () => {
  it('UT-30 số ngày trong khoảng 1 đến 14', () => {
    for (const [days, expected] of [[0, false], [1, true], [14, true], [15, false]] as const) {
      assert.equal(ok(generateItineraryInputSchema, { ...planner, days }), expected, String(days))
    }
  })
  it('UT-31 số người trong khoảng 1 đến 20', () => {
    for (const [people, expected] of [[0, false], [1, true], [20, true], [21, false]] as const) {
      assert.equal(ok(generateItineraryInputSchema, { ...planner, people }), expected, String(people))
    }
  })
  it('UT-32 từ chối điểm đến trống và ngân sách âm', () => {
    assert.equal(ok(generateItineraryInputSchema, { ...planner, destination: '' }), false)
    assert.equal(ok(generateItineraryInputSchema, { ...planner, budget: -1 }), false)
  })
  it('UT-33 chấp nhận lịch trình đúng cấu trúc, từ chối loại hoạt động lạ', () => {
    const activity = { time: '08:00', place: 'Cầu Rồng', type: 'attraction' }
    const itinerary = {
      title: 't', description: 'd', duration_days: 1, total_cost: 0,
      days: [{ day: 1, title: 'Ngày 1', cost: 0, activities: [activity] }],
    }
    assert.equal(ok(aiItinerarySchema, itinerary), true)
    itinerary.days[0].activities = [{ ...activity, type: 'shopping' }]
    assert.equal(ok(aiItinerarySchema, itinerary), false)
  })
})

describe('độ mạnh mật khẩu', () => {
  it('UT-34 đánh dấu đủ bốn tiêu chí', () => {
    assert.deepEqual(validatePassword('Abcdef12').map((r) => r.match), [true, true, true, true])
    assert.deepEqual(validatePassword('abc').map((r) => r.match), [false, false, true, false])
  })
})
