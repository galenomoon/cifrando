import { SegmentedControl } from '../../../components/segmented-control'
import { SettingRow } from '../../../components/setting-row'
import { useThemePreference } from '../../../hooks/use-theme-preference'
import { changeThemePreference } from '../../../stores/theme-preference-store'
import { THEME_OPTIONS } from '../_constants/theme-options'

export function ThemeSetting() {
  const themePreference = useThemePreference()
  return (
    <SettingRow label="Tema" hint="Sistema segue o claro ou escuro do aparelho">
      <SegmentedControl label="Tema" options={THEME_OPTIONS} value={themePreference} onChange={changeThemePreference} />
    </SettingRow>
  )
}
