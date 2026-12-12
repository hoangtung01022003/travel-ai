// Tính giá đơn đặt ở máy chủ. Không import alias để chạy được bằng node:test.

export type BookingType = 'tour' | 'hotel'

export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 20

/** quantity là số người (tour) hoặc số đêm (khách sạn) */
export function isValidQuantity(quantity: unknown): quantity is number {
  return (
    Number.isInteger(quantity) &&
    (quantity as number) >= MIN_QUANTITY &&
    (quantity as number) <= MAX_QUANTITY
  )
}

export function computeTotal(unitPrice: number, quantity: number): number {
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
    throw new Error('Đơn giá không hợp lệ')
  }
  if (!isValidQuantity(quantity)) {
    throw new Error(`Số lượng phải từ ${MIN_QUANTITY} đến ${MAX_QUANTITY}`)
  }
  return Math.round(unitPrice) * quantity
}
