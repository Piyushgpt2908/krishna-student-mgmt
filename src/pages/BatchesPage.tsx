import * as React from 'react'
import {
  BookOpen,
  Calendar,
  Clock,
  Edit2,
  Layers,
  Plus,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { FieldLabel, Input, SelectInput } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { useAppStore } from '@/store/useAppStore'
import type { Batch, NavSection } from '@/types/domain'

interface BatchesPageProps {
  onNavigate: (section: NavSection, context?: { batchId?: string }) => void
}

export function BatchesPage({ onNavigate }: BatchesPageProps) {
  const { state, addAcademicYear, setActiveAcademicYear, addStandard, addStream, addBatch, updateBatch } =
    useAppStore()
  const { toast } = useToast()

  const activeYear = state.academicYears.find((y) => y.isActive) ?? state.academicYears[0]
  const [selectedYearId, setSelectedYearId] = React.useState(activeYear?.id ?? '')
  const [filterStdId, setFilterStdId] = React.useState('all')
  const [filterStreamId, setFilterStreamId] = React.useState('all')

  // Modals
  const [batchModalOpen, setBatchModalOpen] = React.useState(false)
  const [editingBatch, setEditingBatch] = React.useState<Batch | null>(null)
  const [stdModalOpen, setStdModalOpen] = React.useState(false)
  const [streamModalOpen, setStreamModalOpen] = React.useState(false)
  const [yearModalOpen, setYearModalOpen] = React.useState(false)

  // Batch form state
  const [bYearId, setBYearId] = React.useState(selectedYearId)
  const [bStdId, setBStdId] = React.useState(state.standards[0]?.id ?? '')
  const [bStreamId, setBStreamId] = React.useState(state.streams[0]?.id ?? '')
  const [bName, setBName] = React.useState('')
  const [bCode, setBCode] = React.useState('')
  const [bTiming, setBTiming] = React.useState('')
  const [bCapacity, setBCapacity] = React.useState('45')
  const [bActive, setBActive] = React.useState(true)

  // Quick hierarchy forms
  const [newStdName, setNewStdName] = React.useState('')
  const [newStreamName, setNewStreamName] = React.useState('')
  const [newStreamCode, setNewStreamCode] = React.useState('')
  const [newYearLabel, setNewYearLabel] = React.useState('')
  const [newYearStart, setNewYearStart] = React.useState('2027-06-15')
  const [newYearEnd, setNewYearEnd] = React.useState('2028-04-30')

  const openCreateBatch = () => {
    setEditingBatch(null)
    setBYearId(selectedYearId || activeYear?.id || '')
    setBStdId(state.standards[0]?.id ?? '')
    setBStreamId(state.streams[0]?.id ?? '')
    setBName('')
    setBCode('')
    setBTiming('07:30 AM – 10:30 AM')
    setBCapacity('45')
    setBActive(true)
    setBatchModalOpen(true)
  }

  const openEditBatch = (batch: Batch) => {
    setEditingBatch(batch)
    setBYearId(batch.academicYearId)
    setBStdId(batch.standardId)
    setBStreamId(batch.streamId)
    setBName(batch.name)
    setBCode(batch.code)
    setBTiming(batch.timing)
    setBCapacity(String(batch.capacity))
    setBActive(batch.isActive)
    setBatchModalOpen(true)
  }

  const handleSaveBatch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bYearId || !bStdId || !bStreamId || !bName.trim() || !bCode.trim()) {
      toast({ variant: 'error', title: 'Missing fields', description: 'Please fill in all required batch details.' })
      return
    }
    const cap = Number.parseInt(bCapacity, 10)
    if (Number.isNaN(cap) || cap <= 0) {
      toast({ variant: 'error', title: 'Invalid capacity', description: 'Capacity must be a positive number.' })
      return
    }

    if (editingBatch) {
      updateBatch({
        ...editingBatch,
        academicYearId: bYearId,
        standardId: bStdId,
        streamId: bStreamId,
        name: bName.trim(),
        code: bCode.trim().toUpperCase(),
        timing: bTiming.trim(),
        capacity: cap,
        isActive: bActive,
      })
      toast({ variant: 'success', title: 'Batch updated', description: `${bName.trim()} saved.` })
    } else {
      addBatch({
        academicYearId: bYearId,
        standardId: bStdId,
        streamId: bStreamId,
        name: bName.trim(),
        code: bCode.trim().toUpperCase(),
        timing: bTiming.trim() || 'TBD',
        capacity: cap,
        isActive: bActive,
      })
      toast({ variant: 'success', title: 'Batch created', description: `${bName.trim()} added to academic structure.` })
    }
    setBatchModalOpen(false)
  }

  const handleCreateStandard = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStdName.trim()) return
    if (state.standards.some((s) => s.name.toLowerCase() === newStdName.trim().toLowerCase())) {
      toast({ variant: 'error', title: 'Duplicate standard', description: 'This standard already exists.' })
      return
    }
    addStandard(newStdName.trim())
    toast({ variant: 'success', title: 'Standard added', description: `${newStdName.trim()} created.` })
    setNewStdName('')
    setStdModalOpen(false)
  }

  const handleCreateStream = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStreamName.trim() || !newStreamCode.trim()) return
    if (state.streams.some((s) => s.name.toLowerCase() === newStreamName.trim().toLowerCase())) {
      toast({ variant: 'error', title: 'Duplicate stream', description: 'This stream already exists.' })
      return
    }
    addStream(newStreamName.trim(), newStreamCode.trim())
    toast({ variant: 'success', title: 'Stream added', description: `${newStreamName.trim()} created.` })
    setNewStreamName('')
    setNewStreamCode('')
    setStreamModalOpen(false)
  }

  const handleCreateYear = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newYearLabel.trim()) return
    const created = addAcademicYear({
      label: newYearLabel.trim(),
      startDate: newYearStart,
      endDate: newYearEnd,
      isActive: false,
    })
    setSelectedYearId(created.id)
    toast({ variant: 'success', title: 'Academic year created', description: `${created.label} added.` })
    setNewYearLabel('')
    setYearModalOpen(false)
  }

  const filteredBatches = state.batches.filter((b) => {
    if (selectedYearId && b.academicYearId !== selectedYearId) return false
    if (filterStdId !== 'all' && b.standardId !== filterStdId) return false
    if (filterStreamId !== 'all' && b.streamId !== filterStreamId) return false
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header & Hierarchy Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#172033]">
            Academic Hierarchy & Batch Directory
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Academic Year → Standard → Stream → Batch → Subjects → Students
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setYearModalOpen(true)}>
            <Calendar className="h-3.5 w-3.5" /> Add Year
          </Button>
          <Button variant="outline" size="sm" onClick={() => setStdModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Standard
          </Button>
          <Button variant="outline" size="sm" onClick={() => setStreamModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Stream
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateBatch}>
            <Plus className="h-3.5 w-3.5" /> Create Batch
          </Button>
        </div>
      </div>

      {/* Hierarchy Pills Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Academic Years</CardTitle>
            <CardDescription>Select active session or switch view</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {state.academicYears.map((y) => (
              <div
                key={y.id}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
              >
                <span className="font-semibold text-[#172033]">{y.label}</span>
                {y.isActive ? (
                  <Badge variant="success">Active</Badge>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAcademicYear(y.id)
                      toast({ variant: 'info', title: 'Active year changed', description: `${y.label} is now the active academic year.` })
                    }}
                    className="text-[11px] font-medium text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Set Active
                  </button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Standards</CardTitle>
            <CardDescription>{state.standards.length} configured levels</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {state.standards.map((s) => (
              <Badge key={s.id} variant="navy" className="px-2.5 py-1">
                {s.name}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Streams</CardTitle>
            <CardDescription>{state.streams.length} academic streams</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {state.streams.map((st) => (
              <Badge key={st.id} variant="blue" className="px-2.5 py-1">
                {st.name} ({st.code})
              </Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="w-44">
          <FieldLabel>Academic Year</FieldLabel>
          <SelectInput value={selectedYearId} onChange={(e) => setSelectedYearId(e.target.value)}>
            <option value="">All Years</option>
            {state.academicYears.map((y) => (
              <option key={y.id} value={y.id}>
                {y.label} {y.isActive ? '(Active)' : ''}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className="w-40">
          <FieldLabel>Standard</FieldLabel>
          <SelectInput value={filterStdId} onChange={(e) => setFilterStdId(e.target.value)}>
            <option value="all">All Standards</option>
            {state.standards.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className="w-44">
          <FieldLabel>Stream</FieldLabel>
          <SelectInput value={filterStreamId} onChange={(e) => setFilterStreamId(e.target.value)}>
            <option value="all">All Streams</option>
            {state.streams.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>
        </div>
      </div>

      {/* Batch Cards */}
      {filteredBatches.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="No batches match your filters"
          description="Create a new batch for this Academic Year, Standard, and Stream to start configuring subjects and enrolling students."
          action={
            <Button variant="primary" size="sm" onClick={openCreateBatch}>
              <Plus className="h-4 w-4" /> Create Batch
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredBatches.map((batch) => {
            const std = state.standards.find((s) => s.id === batch.standardId)
            const stream = state.streams.find((s) => s.id === batch.streamId)
            const year = state.academicYears.find((y) => y.id === batch.academicYearId)
            const activeEnrolled = state.students.filter(
              (s) => s.batchId === batch.id && s.status === 'Active'
            ).length
            const cfg = state.batchSubjectConfigs.find((c) => c.batchId === batch.id)
            const compulsoryCount = cfg?.compulsorySubjectIds.length ?? 0
            const optGroupCount = cfg?.optionalGroups.length ?? 0
            const fillPct = Math.min(100, Math.round((activeEnrolled / Math.max(1, batch.capacity)) * 100))

            return (
              <Card key={batch.id} className="flex flex-col justify-between transition-shadow hover:shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="navy">{batch.code}</Badge>
                        <Badge variant={batch.isActive ? 'success' : 'default'}>
                          {batch.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <CardTitle className="mt-2">
                        {std?.name} {stream?.name} – {batch.name}
                      </CardTitle>
                      <CardDescription>AY {year?.label}</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditBatch(batch)}
                      title="Edit Batch"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{batch.timing}</span>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-slate-600">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        Active Students
                      </span>
                      <span className="font-semibold text-[#172033]">
                        {activeEnrolled} / {batch.capacity}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs text-slate-600">
                    <span className="font-medium text-[#172033]">Subject Rules: </span>
                    {compulsoryCount} compulsory • {optGroupCount} optional group{optGroupCount === 1 ? '' : 's'}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => onNavigate('subjects', { batchId: batch.id })}
                    >
                      <BookOpen className="h-3.5 w-3.5" /> Configure Subjects
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => onNavigate('students', { batchId: batch.id })}
                    >
                      <Users className="h-3.5 w-3.5" /> Students
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create / Edit Batch Modal */}
      <Dialog open={batchModalOpen} onOpenChange={setBatchModalOpen}>
        <DialogContent maxWidthClass="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingBatch ? 'Edit Batch' : 'Create New Batch'}</DialogTitle>
            <DialogDescription>
              Link this batch to an Academic Year, Standard, and Stream.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveBatch}>
            <DialogBody className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <FieldLabel required>Academic Year</FieldLabel>
                  <SelectInput value={bYearId} onChange={(e) => setBYearId(e.target.value)}>
                    {state.academicYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.label}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Standard</FieldLabel>
                  <SelectInput value={bStdId} onChange={(e) => setBStdId(e.target.value)}>
                    {state.standards.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Stream</FieldLabel>
                  <SelectInput value={bStreamId} onChange={(e) => setBStreamId(e.target.value)}>
                    {state.streams.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel required>Batch Name</FieldLabel>
                  <Input
                    placeholder="e.g., Afternoon Batch"
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Batch Code</FieldLabel>
                  <Input
                    placeholder="e.g., 11COM-A"
                    value={bCode}
                    onChange={(e) => setBCode(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel>Timing</FieldLabel>
                  <Input
                    placeholder="e.g., 12:30 PM – 03:30 PM"
                    value={bTiming}
                    onChange={(e) => setBTiming(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Capacity</FieldLabel>
                  <Input
                    type="number"
                    min={1}
                    value={bCapacity}
                    onChange={(e) => setBCapacity(e.target.value)}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bActive}
                  onChange={(e) => setBActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Batch is active for new admissions
              </label>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBatchModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingBatch ? 'Save Changes' : 'Create Batch'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Standard Modal */}
      <Dialog open={stdModalOpen} onOpenChange={setStdModalOpen}>
        <DialogContent maxWidthClass="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Standard</DialogTitle>
            <DialogDescription>e.g., 10th, 11th, 12th, FYJC</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateStandard}>
            <DialogBody>
              <FieldLabel required>Standard Name</FieldLabel>
              <Input
                placeholder="e.g., 10th SSC"
                value={newStdName}
                onChange={(e) => setNewStdName(e.target.value)}
              />
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStdModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Add Standard
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Stream Modal */}
      <Dialog open={streamModalOpen} onOpenChange={setStreamModalOpen}>
        <DialogContent maxWidthClass="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Stream</DialogTitle>
            <DialogDescription>e.g., Arts, JEE/NEET Foundation</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateStream}>
            <DialogBody className="space-y-3">
              <div>
                <FieldLabel required>Stream Name</FieldLabel>
                <Input
                  placeholder="e.g., Arts"
                  value={newStreamName}
                  onChange={(e) => setNewStreamName(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel required>Stream Code</FieldLabel>
                <Input
                  placeholder="e.g., ART"
                  value={newStreamCode}
                  onChange={(e) => setNewStreamCode(e.target.value)}
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStreamModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Add Stream
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Academic Year Modal */}
      <Dialog open={yearModalOpen} onOpenChange={setYearModalOpen}>
        <DialogContent maxWidthClass="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Academic Year</DialogTitle>
            <DialogDescription>Create a new academic session</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateYear}>
            <DialogBody className="space-y-3">
              <div>
                <FieldLabel required>Year Label</FieldLabel>
                <Input
                  placeholder="e.g., 2027-28"
                  value={newYearLabel}
                  onChange={(e) => setNewYearLabel(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Start Date</FieldLabel>
                  <Input
                    type="date"
                    value={newYearStart}
                    onChange={(e) => setNewYearStart(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>End Date</FieldLabel>
                  <Input
                    type="date"
                    value={newYearEnd}
                    onChange={(e) => setNewYearEnd(e.target.value)}
                  />
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setYearModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Add Year
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
