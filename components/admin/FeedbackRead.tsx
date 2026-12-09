'use client'
import { useTransition } from 'react'
import { setFeedbackRead } from '@/app/admin/actions'

export default function FeedbackRead({ id, read }: { id: string; read: boolean }) {
  const [pending, start] = useTransition()
  return (
    <button className="btn btn--outline mini" style={{ width: 'fit-content' }} disabled={pending} onClick={() => start(() => setFeedbackRead(id, !read))}>
      {read ? 'Marcar como no leído' : 'Marcar como leído'}
    </button>
  )
}
