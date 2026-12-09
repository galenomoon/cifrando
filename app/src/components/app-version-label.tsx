import { describeAppVersion } from '../utils/describe-app-version'

export function AppVersionLabel() {
  return <p className="mt-5 text-center font-mono text-[11px] text-text-faint">{describeAppVersion()}</p>
}
