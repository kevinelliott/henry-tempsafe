export type StationType = 'cold' | 'hot' | 'frozen' | 'receiving'

export const FDA_RANGES: Record<StationType, { min: number; max: number; label: string; rule: string }> = {
  cold: { min: 0, max: 41, label: 'Cold Storage', rule: 'Must be ≤41°F (FDA Food Code 3-501.16)' },
  hot: { min: 135, max: 212, label: 'Hot Holding', rule: 'Must be ≥135°F (FDA Food Code 3-501.16)' },
  frozen: { min: -20, max: 0, label: 'Frozen Storage', rule: 'Must be ≤0°F (FDA Food Code 3-501.11)' },
  receiving: { min: 0, max: 41, label: 'Receiving', rule: 'Must be ≤41°F at receiving (FDA Food Code 3-502.11)' },
}

export function getDefaultRange(type: StationType): { target_min: number; target_max: number } {
  const range = FDA_RANGES[type]
  return { target_min: range.min, target_max: range.max }
}

export function isInRange(temp: number, min: number, max: number, type: StationType): boolean {
  if (type === 'hot') return temp >= min
  if (type === 'frozen') return temp <= max
  return temp >= min && temp <= max
}

export function getTempStatus(temp: number, min: number, max: number, type: StationType): {
  inRange: boolean
  severity: 'ok' | 'warning' | 'critical'
  message: string
} {
  const inRange = isInRange(temp, min, max, type)
  if (inRange) return { inRange: true, severity: 'ok', message: 'Temperature in safe range' }

  const deviation = type === 'hot' ? min - temp : type === 'frozen' ? temp - max : Math.max(min - temp, temp - max)

  const severity = deviation > 10 ? 'critical' : 'warning'
  const message = type === 'hot'
    ? `${deviation.toFixed(1)}°F below minimum safe temperature`
    : type === 'frozen'
    ? `${deviation.toFixed(1)}°F above maximum safe temperature`
    : temp < min
    ? `${(min - temp).toFixed(1)}°F below minimum safe temperature`
    : `${(temp - max).toFixed(1)}°F above maximum safe temperature`

  return { inRange: false, severity, message }
}

export const CORRECTIVE_ACTIONS = [
  { value: 'discarded', label: 'Food Discarded', description: 'Item was discarded per health code' },
  { value: 'reheated', label: 'Reheated', description: 'Food was reheated to safe temperature' },
  { value: 'moved', label: 'Moved to Safe Storage', description: 'Item moved to properly functioning unit' },
  { value: 'equipment_serviced', label: 'Equipment Serviced', description: 'Equipment repaired or adjusted' },
  { value: 'cooled_down', label: 'Cooled Down', description: 'Food cooled to safe temperature' },
  { value: 'other', label: 'Other Action Taken', description: 'See notes for details' },
]
