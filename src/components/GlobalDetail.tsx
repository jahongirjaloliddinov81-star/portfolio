import { ProjectDetail } from './ProjectDetail'
import { ui, useUI } from '../lib/store'

/** The full project page, opened from the window's "Details" button or the pill nav. */
export function GlobalDetail() {
  const detail = useUI((s) => s.detail)
  if (!detail) return null
  return (
    <ProjectDetail
      key={detail.project.id}
      project={detail.project}
      from={null}
      initialImage={0}
      onClose={() => ui.closeDetail()}
      onNavigate={(p) => ui.openDetail(p)}
      onLive={(p) => {
        ui.closeDetail()
        if (!ui.get().win) ui.openWindow({ project: p, imageIndex: 0, from: null })
      }}
    />
  )
}
