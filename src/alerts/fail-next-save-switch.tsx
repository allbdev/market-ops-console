/**
 * FailNextSaveSwitch: the demo control that makes the next save fail, so a reviewer can see
 * the optimistic rule roll back and the Retry toast without breaking the server.
 */
import { Label } from '#/ui/label'
import { Switch } from '#/ui/switch'

export interface FailNextSaveSwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

/** A labelled switch with a line saying it is a demo control that resets after one save. */
export function FailNextSaveSwitch({ checked, onCheckedChange }: FailNextSaveSwitchProps) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-dashed border-line-strong p-3">
      <div className="flex items-center gap-2.5">
        <Switch
          id="fail-next-save"
          checked={checked}
          onCheckedChange={onCheckedChange}
          aria-describedby="fail-next-save-hint"
        />
        <Label htmlFor="fail-next-save">Demo: make the next save fail</Label>
      </div>
      <p id="fail-next-save-hint" className="text-xs text-ink-muted">
        The API answers 503 once, so you can see the rule roll back and retry it. Turns itself off after one
        save.
      </p>
    </div>
  )
}
