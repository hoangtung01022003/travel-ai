import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { formatPrice, getInitials, slugify, timeAgo, truncate } from '../lib/utils/common.ts'

describe('hàm tiện ích hiển thị', () => {
  it('UT-40 tạo slug không dấu từ tên tiếng Việt', () => {
    assert.equal(slugify('  Đà Nẵng - Hội An! '), 'da-nang-hoi-an')
  })
  it('UT-41 định dạng tiền Việt Nam', () => {
    assert.match(formatPrice(1_500_000), /^1\.500\.000\s?₫$/)
  })
  it('UT-42 lấy tối đa hai chữ cái đầu của tên', () => {
    assert.equal(getInitials('nguyễn văn an'), 'NV')
  })
  it('UT-43 cắt chuỗi dài và giữ nguyên chuỗi ngắn', () => {
    assert.equal(truncate('abcdef', 3), 'abc...')
    assert.equal(truncate('abc', 3), 'abc')
  })
  it('UT-44 mô tả khoảng thời gian đã qua', () => {
    const ago = (sec: number) => timeAgo(new Date(Date.now() - sec * 1000).toISOString())
    assert.equal(ago(5), 'Vừa xong')
    assert.equal(ago(120), '2 phút trước')
    assert.equal(ago(3 * 86400), '3 ngày trước')
  })
})
