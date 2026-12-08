import { SegmentedControl } from '../../../components/segmented-control'
import type { MemberRole } from '../../../services/setlist-sharing-api'

type RolePickerProps = {
  label: string
  role: MemberRole
  onChange: (role: MemberRole) => void
}

const ROLE_OPTIONS: { value: MemberRole; label: string }[] = [
  { value: 'editor', label: 'Edita' },
  { value: 'viewer', label: 'Só lê' },
]

export function RolePicker({ label, role, onChange }: RolePickerProps) {
  return <SegmentedControl label={label} options={ROLE_OPTIONS} value={role} onChange={onChange} />
}
