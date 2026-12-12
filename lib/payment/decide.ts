// Quyết định cách xử lý một phản hồi VNPay đã xác minh chữ ký.

export type PaymentDecision = 'already_paid' | 'amount_mismatch' | 'success' | 'failed'

export function decidePayment(
  booking: { payment_status: string | null; total_price: number | string },
  result: { amount: number; responseCode: string }
): PaymentDecision {
  if (booking.payment_status === 'paid') return 'already_paid'
  if (result.amount !== Number(booking.total_price)) return 'amount_mismatch'
  return result.responseCode === '00' ? 'success' : 'failed'
}
