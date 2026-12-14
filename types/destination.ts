import { Database } from '@/types/database'
import { Profile } from '@/types/user'

export type Destination = Database['public']['Tables']['destinations']['Row']
export type DestinationTag =
  Database['public']['Tables']['destination_tags']['Row']
export type DestinationImage =
  Database['public']['Tables']['destination_images']['Row']

export type Review = Pick<
  Database['public']['Tables']['reviews']['Row'],
  'id' | 'rating' | 'comment' | 'created_at'
> & { profiles: Pick<Profile, 'full_name' | 'avatar_url'> }

export type DestinationTagCustom = {
  tags: Omit<Database['public']['Tables']['tags']['Row'], 'created_at'>[]
}

export type DestinationDetail = Destination & {
  reviews: Review[]
  hotels: Pick<
    Database['public']['Tables']['hotels']['Row'],
    'id' | 'name' | 'slug' | 'address' | 'cover_image' | 'star_rating' | 'avg_rating' | 'min_price'
  >[]
  tours: Pick<
    Database['public']['Tables']['tours']['Row'],
    'id' | 'name' | 'slug' | 'cover_image' | 'duration_days' | 'price' | 'avg_rating'
  >[]
  destination_images: Pick<
    Database['public']['Tables']['destination_images']['Row'],
    'id' | 'image_url' | 'caption' | 'sort_order'
  >[]
  attractions: Pick<
    Database['public']['Tables']['attractions']['Row'],
    'id' | 'name' | 'description' | 'image_url' | 'entry_fee' | 'sort_order'
  >[]
  tags: Omit<Database['public']['Tables']['tags']['Row'], 'created_at'>[]
}
