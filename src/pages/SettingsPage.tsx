import * as React from 'react'
import { Database, RotateCcw, Save } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldLabel, Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { SUPABASE_TABLE_MAP } from '@/services/dataProvider'
import { useAppStore } from '@/store/useAppStore'

export function SettingsPage() {
  const { state, updateSettings, resetDemoData } = useAppStore()
  const { toast } = useToast()

  const [instituteName, setInstituteName] = React.useState(state.settings.instituteName)
  const [branchName, setBranchName] = React.useState(state.settings.branchName)
  const [address, setAddress] = React.useState(state.settings.address)
  const [phone, setPhone] = React.useState(state.settings.phone)
  const [email, setEmail] = React.useState(state.settings.email)
  const [lowAttendanceThreshold, setLowAttendanceThreshold] = React.useState(
    String(state.settings.lowAttendanceThreshold)
  )
  const [passingDefaultPercent, setPassingDefaultPercent] = React.useState(
    String(state.settings.passingDefaultPercent)
  )
  const [confirmReset, setConfirmReset] = React.useState(false)

  React.useEffect(() => {
    setInstituteName(state.settings.instituteName)
    setBranchName(state.settings.branchName)
    setAddress(state.settings.address)
    setPhone(state.settings.phone)
    setEmail(state.settings.email)
    setLowAttendanceThreshold(String(state.settings.lowAttendanceThreshold))
    setPassingDefaultPercent(String(state.settings.passingDefaultPercent))
  }, [state.settings])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings({
      instituteName: instituteName.trim() || 'Krishna Coaching Classes',
      branchName: branchName.trim() || 'Vikhroli, Mumbai',
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
      lowAttendanceThreshold: Math.min(100, Math.max(10, Number(lowAttendanceThreshold) || 75)),
      passingDefaultPercent: Math.min(100, Math.max(10, Number(passingDefaultPercent) || 35)),
    })
    toast({
      variant: 'success',
      title: 'Settings saved',
      description: 'Institute branding and alert thresholds updated.',
    })
  }

  const handleReset = () => {
    resetDemoData()
    setConfirmReset(false)
    toast({
      variant: 'info',
      title: 'Demo data restored',
      description: 'All 28 fictional students, 8 batches, attendance, and test records reset to defaults.',
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Institute Profile & Academic Thresholds</CardTitle>
            <CardDescription>
              Used across PDF report headers, alerts, and dashboard indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel>Institute Name</FieldLabel>
                  <Input
                    value={instituteName}
                    onChange={(e) => setInstituteName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Branch / Location</FieldLabel>
                  <Input value={branchName} onChange={(e) => setBranchName(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel>Address</FieldLabel>
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Contact Phone</FieldLabel>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Admin Email</FieldLabel>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Low Attendance Alert Threshold (%)</FieldLabel>
                  <Input
                    type="number"
                    min={10}
                    max={100}
                    value={lowAttendanceThreshold}
                    onChange={(e) => setLowAttendanceThreshold(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Default Passing Benchmark (%)</FieldLabel>
                  <Input
                    type="number"
                    min={10}
                    max={100}
                    value={passingDefaultPercent}
                    onChange={(e) => setPassingDefaultPercent(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" variant="primary">
                <Save className="h-4 w-4" /> Save Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-5 lg:col-span-5">
          {/* Demo Data Reset */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Demo Data Management</CardTitle>
                <Badge variant="warning">DEMO MODE</Badge>
              </div>
              <CardDescription>
                All changes persist automatically in browser localStorage.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-slate-600">
                Restore the original Krishna Coaching Classes sample dataset (8 batches, 28
                students, 8 teachers, attendance sessions, and tests).
              </p>
              {!confirmReset ? (
                <Button variant="outline" onClick={() => setConfirmReset(true)}>
                  <RotateCcw className="h-4 w-4" /> Reset Sample Demo Data
                </Button>
              ) : (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-2">
                  <p className="text-xs font-medium text-red-700">
                    Confirm reset? Any custom students, attendance, or marks added in this browser
                    will be replaced by the default demo data.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="destructive" size="sm" onClick={handleReset}>
                      Yes, Reset Data
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Supabase-Ready Architecture */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-[#2563EB]" />
                  Supabase-Ready Architecture
                </CardTitle>
                <Badge variant="blue">localStorage Active</Badge>
              </div>
              <CardDescription>
                Decoupled repository layer (`src/services/dataProvider.ts`)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-slate-600">
              <p>
                Every collection maps directly to normalized PostgreSQL tables for seamless
                Supabase migration without rewriting UI modules:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.values(SUPABASE_TABLE_MAP).map((tbl) => (
                  <code
                    key={tbl}
                    className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-[#17365D]"
                  >
                    {tbl}
                  </code>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
