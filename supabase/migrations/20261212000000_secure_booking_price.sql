-- Chặn client tự đặt giá hoặc trạng thái thanh toán khi gọi thẳng API của Supabase.

CREATE OR REPLACE FUNCTION public.enforce_booking_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  unit numeric;
  title text;
BEGIN
  -- service role và kết nối trực tiếp (migration, seed) không bị ràng buộc
  IF coalesce(auth.role(), '') <> 'authenticated' THEN
    RETURN NEW;
  END IF;

  IF NEW.num_people < 1 OR NEW.num_people > 20 THEN
    RAISE EXCEPTION 'invalid quantity';
  END IF;

  IF NEW.booking_type = 'tour' THEN
    SELECT price, name INTO unit, title FROM tours WHERE id = NEW.tour_id AND is_active;
    NEW.hotel_id := NULL;
  ELSE
    -- giá gửi lên chỉ được chấp nhận nếu là giá một loại phòng hoặc giá thấp nhất của khách sạn
    SELECT h.name,
           CASE WHEN EXISTS (SELECT 1 FROM room_types r WHERE r.hotel_id = h.id AND r.price_per_night = NEW.item_price_snapshot)
                THEN NEW.item_price_snapshot ELSE h.min_price END
      INTO title, unit
      FROM hotels h WHERE h.id = NEW.hotel_id;
    NEW.tour_id := NULL;
  END IF;

  IF unit IS NULL OR unit <= 0 THEN
    RAISE EXCEPTION 'invalid booking item';
  END IF;

  NEW.item_name := title;
  NEW.item_price_snapshot := unit;
  NEW.total_price := unit * NEW.num_people;
  NEW.status := 'pending';
  NEW.payment_status := 'unpaid';
  NEW.paid_at := NULL;
  NEW.payment_ref := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_booking_insert ON public.bookings;
CREATE TRIGGER trg_enforce_booking_insert
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_insert();

-- Mọi cập nhật đơn trong ứng dụng đều dùng service role; khách không cần quyền UPDATE.
DROP POLICY IF EXISTS "Users can cancel own bookings" ON public.bookings;
