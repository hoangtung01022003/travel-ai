-- Cho phép lưu tour vào danh sách yêu thích.
ALTER TYPE public.wishlist_target_type ADD VALUE IF NOT EXISTS 'tour';
