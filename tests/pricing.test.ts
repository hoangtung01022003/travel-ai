import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { computeTotal, isValidQuantity } from '../lib/booking/pricing.ts'

describe('tính giá đơn đặt', () => {
  it('UT-01 nhân đơn giá với số người hoặc số đêm', () => {
    assert.equal(computeTotal(2_000_000, 3), 6_000_000)
  })
  it('UT-02 nhận hai biên 1 và 20', () => {
    assert.equal(computeTotal(100_000, 1), 100_000)
    assert.equal(computeTotal(100_000, 20), 2_000_000)
  })
  it('UT-03 từ chối số lượng ngoài khoảng hoặc không nguyên', () => {
    for (const q of [0, -1, 21, 1.5, Number.NaN, '2']) {
      assert.equal(isValidQuantity(q), false, String(q))
    }
    assert.throws(() => computeTotal(100_000, 0))
  })
  it('UT-04 từ chối đơn giá không hợp lệ', () => {
    for (const p of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => computeTotal(p, 2), String(p))
    }
  })
})
