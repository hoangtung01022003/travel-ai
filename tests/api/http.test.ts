// Kiểm thử API và điều hướng trên server đang chạy. Chỉ gửi yêu cầu không làm thay đổi dữ liệu.
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const call = (path: string, init?: RequestInit) =>
  fetch(BASE + path, { redirect: 'manual', ...init })
const post = (path: string, body: unknown = {}) =>
  call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

describe('trang công khai', () => {
  const pages = [
    ['API-01', 'trang chủ', '/'],
    ['API-02', 'danh sách điểm đến', '/destinations'],
    ['API-03', 'chi tiết điểm đến', '/destinations/da-nang'],
    ['API-04', 'danh sách khách sạn', '/hotels'],
    ['API-05', 'danh sách tour', '/tours'],
    ['API-06', 'AI Planner', '/ai-planner'],
    ['API-07', 'đăng nhập', '/login'],
    ['API-08', 'đăng ký', '/register'],
  ]
  for (const [id, name, path] of pages) {
    it(`${id} mở được trang ${name}`, async () => assert.equal((await call(path)).status, 200))
  }
})

describe('chặn khách ở trang riêng tư', () => {
  const pages = [['API-10', '/admin'], ['API-11', '/profile'], ['API-12', '/my-tours'], ['API-13', '/wishlist'], ['API-14', '/itineraries']]
  for (const [id, path] of pages) {
    it(`${id} chuyển ${path} về trang đăng nhập`, async () => {
      const res = await call(path)
      assert.ok([302, 307].includes(res.status), String(res.status))
      assert.match(res.headers.get('location') ?? '', /\/login\?next=/)
    })
  }
})

describe('API yêu cầu quyền', () => {
  const posts = [
    ['API-20', '/api/admin/destinations/tags'], ['API-21', '/api/admin/destinations/images'],
    ['API-22', '/api/admin/hotels/rooms'], ['API-23', '/api/admin/hotels/amenities'],
    ['API-24', '/api/admin/tours/itineraries'], ['API-25', '/api/upload'],
    ['API-26', '/api/reviews'], ['API-27', '/api/payment/create-payment-url'],
  ]
  for (const [id, path] of posts) {
    it(`${id} trả 401 cho khách gọi POST ${path}`, async () => assert.equal((await post(path)).status, 401))
  }
  it('API-28 trả 401 cho khách tra cứu mã khách sạn ở khu quản trị', async () => {
    assert.equal((await call('/api/admin/hotels/get-id?slug=x')).status, 401)
  })
  it('API-29 yêu cầu đăng nhập trước khi thanh toán lại', async () => {
    const res = await call('/api/payment/retry?id=00000000-0000-0000-0000-000000000000')
    assert.match(res.headers.get('location') ?? '', /\/login/)
  })
})

describe('kiểm tra dữ liệu đầu vào AI Planner', () => {
  it('API-30 trả 400 khi thiếu điểm đến', async () => {
    assert.equal((await post('/api/ai/generate-itinerary', { days: 3, people: 2 })).status, 400)
  })
  it('API-31 trả 400 khi số ngày vượt quá 14', async () => {
    assert.equal((await post('/api/ai/generate-itinerary', { destination: 'Đà Nẵng', days: 15 })).status, 400)
  })
  it('API-32 trả 400 khi số người vượt quá 20', async () => {
    assert.equal((await post('/api/ai/generate-itinerary', { destination: 'Đà Nẵng', people: 21 })).status, 400)
  })
})
