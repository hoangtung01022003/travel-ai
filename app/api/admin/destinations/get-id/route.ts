import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { adminGuard } from '@/lib/auth/require-admin'

export async function GET(req: Request) {
  const denied = await adminGuard()
  if (denied) return denied
  const { searchParams } = new URL(req.url)
  const slug = searchParams.get('slug')
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })

  const supabase = createAdminClient()
  const { data, error } = await supabase.from('destinations').select('id').eq('slug', slug).single()
  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ id: data.id })
}
