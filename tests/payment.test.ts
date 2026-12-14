import { before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createPaymentUrl, verifyCallback } from '../lib/payment/vnpay.ts'
import { decidePayment } from '../lib/payment/decide.ts'

before(() => {
  process.env.VNPAY_TMN_CODE = 'TESTCODE'
  process.env.VNPAY_HASH_SECRET = 'test-only-secret'
  process.env.VNPAY_URL = 'https://vnpay.test/pay'
})

function signedQuery() {
  const url = createPaymentUrl({
    bookingId: 'booking-1',
    amount: 1_500_000,
    orderDesc: 'Dat tour - Đà Nẵng 3 ngày',
    clientIp: '127.0.0.1',
    baseUrl: 'http://localhost:3000',
  })
  return Object.fromEntries(new URL(url).searchParams) as Record<string, string>
}

describe('chữ ký VNPay', () => {
  it('UT-05 gửi số tiền nhân 100 và mã đơn', () => {
    const q = signedQuery()
    assert.equal(q.vnp_Amount, '150000000')
    assert.equal(q.vnp_TxnRef, 'booking-1')
  })
  it('UT-06 chấp nhận dữ liệu đúng chữ ký', () => {
    const r = verifyCallback(signedQuery())
    assert.equal(r.isValid, true)
    assert.equal(r.amount, 1_500_000)
  })
  it('UT-07 từ chối khi số tiền bị sửa', () => {
    assert.equal(verifyCallback({ ...signedQuery(), vnp_Amount: '100' }).isValid, false)
  })
  it('UT-08 từ chối khi thiếu chữ ký', () => {
    const q = signedQuery()
    delete q.vnp_SecureHash
    assert.equal(verifyCallback(q).isValid, false)
  })
})

describe('xử lý kết quả thanh toán', () => {
  const unpaid = { payment_status: 'unpaid', total_price: '1500000' }
  it('UT-09 thành công khi mã 00 và đúng số tiền', () => {
    assert.equal(decidePayment(unpaid, { amount: 1_500_000, responseCode: '00' }), 'success')
  })
  it('UT-10 thất bại khi mã khác 00', () => {
    assert.equal(decidePayment(unpaid, { amount: 1_500_000, responseCode: '24' }), 'failed')
  })
  it('UT-11 từ chối khi sai số tiền', () => {
    assert.equal(decidePayment(unpaid, { amount: 1000, responseCode: '00' }), 'amount_mismatch')
  })
  it('UT-12 bỏ qua phản hồi lặp lại cho đơn đã thanh toán', () => {
    const paid = { payment_status: 'paid', total_price: 1_500_000 }
    assert.equal(decidePayment(paid, { amount: 1_500_000, responseCode: '24' }), 'already_paid')
  })
})
