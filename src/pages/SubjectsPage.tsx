import * as React from 'react'
import {
  BookOpen,
  Check,
  Copy,
  Edit2,
  Plus,
  Save,
  Trash2,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/toast'
import { cn, generateId } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { OptionalSubjectGroup, Subject } from '@/types/domain'
import { getBatchDisplayName } from '@/utils/analytics'

interface SubjectsPageProps {
  initialBatchId?: string
}

export function SubjectsPage({ initialBatchId }: SubjectsPageProps) {
  const {
    state,
    addSubject,
    updateSubject,
    saveBatchSubjectConfig,
    copyBatchSubjectConfig,
  } = useAppStore()
  const { toast } = useToast()

  const [selectedBatchId, setSelectedBatchId] = React.useState(
    initialBatchId && state.batches.some((b) => b.id === initialBatchId)
      ? initialBatchId
      : state.batches[0]?.id ?? ''
  )

  React.useEffect(() => {
    if (initialBatchId && state.batches.some((b) => b.id === initialBatchId)) {
      setSelectedBatchId(initialBatchId)
    }
  }, [initialBatchId, state.batches])

  // Draft state for selected batch config
  const [compulsoryIds, setCompulsoryIds] = React.useState<string[]>([])
  const [optionalGroups, setOptionalGroups] = React.useState<OptionalSubjectGroup[]>([])
  const [copySourceBatchId, setCopySourceBatchId] = React.useState('')

  React.useEffect(() => {
    const cfg = state.batchSubjectConfigs.find((c) => c.batchId === selectedBatchId)
    setCompulsoryIds(cfg ? [...cfg.compulsorySubjectIds] : [])
    setOptionalGroups(
      cfg
        ? cfg.optionalGroups.map((g) => ({ ...g, subjectIds: [...g.subjectIds] }))
        : []
    )
  }, [selectedBatchId, state.batchSubjectConfigs])

  // Master Subject Modal
  const [subModalOpen, setSubModalOpen] = React.useState(false)
  const [editingSubject, setEditingSubject] = React.useState<Subject | null>(null)
  const [subName, setSubName] = React.useState('')
  const [subCode, setSubCode] = React.useState('')
  const [subDesc, setSubDesc] = React.useState('')
  const [subActive, setSubActive] = React.useState(true)

  const activeSubjects = state.subjects.filter((s) => s.isActive)

  const toggleCompulsory = (subjectId: string) => {
    setCompulsoryIds((prev) =>
      prev.includes(subjectId) ? prev.filter((id) => id !== subjectId) : [...prev, subjectId]
    )
    // Remove from any optional group if marked compulsory so there is no overlap
    setOptionalGroups((prev) =>
      prev.map((g) => ({
        ...g,
        subjectIds: g.subjectIds.filter((id) => id !== subjectId),
      }))
    )
  }

  const addOptionalGroup = () => {
    const nextNum = optionalGroups.length + 1
    setOptionalGroups((prev) => [
      ...prev,
      {
        id: generateId('grp'),
        name: `Optional Group ${nextNum}`,
        subjectIds: [],
        minSelect: 1,
        maxSelect: 1,
      },
    ])
  }

  const updateGroup = (groupId: string, patch: Partial<OptionalSubjectGroup>) => {
    setOptionalGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...patch } : g))
    )
  }

  const toggleGroupSubject = (groupId: string, subjectId: string) => {
    if (compulsoryIds.includes(subjectId)) {
      toast({
        variant: 'error',
        title: 'Subject is compulsory',
        description: 'Uncheck it from compulsory subjects before adding to an optional group.',
      })
      return
    }
    setOptionalGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g
        const has = g.subjectIds.includes(subjectId)
        const nextIds = has ? g.subjectIds.filter((id) => id !== subjectId) : [...g.subjectIds, subjectId]
        return {
          ...g,
          subjectIds: nextIds,
          maxSelect: Math.max(1, Math.min(g.maxSelect, nextIds.length || 1)),
          minSelect: Math.min(g.minSelect, nextIds.length),
        }
      })
    )
  }

  const removeGroup = (groupId: string) => {
    setOptionalGroups((prev) => prev.filter((g) => g.id !== groupId))
  }

  const handleSaveConfig = () => {
    if (!selectedBatchId) return

    for (const grp of optionalGroups) {
      if (!grp.name.trim()) {
        toast({ variant: 'error', title: 'Group name required', description: 'Every optional group must have a name.' })
        return
      }
      if (grp.subjectIds.length === 0) {
        toast({
          variant: 'error',
          title: 'Empty optional group',
          description: `"${grp.name}" has no available subject options.`,
        })
        return
      }
      if (grp.minSelect < 0 || grp.maxSelect < 1 || grp.minSelect > grp.maxSelect) {
        toast({
          variant: 'error',
          title: 'Invalid selection limits',
          description: `Check min/max limits for "${grp.name}".`,
        })
        return
      }
      if (grp.minSelect > grp.subjectIds.length || grp.maxSelect > grp.subjectIds.length) {
        toast({
          variant: 'error',
          title: 'Selection exceeds options',
          description: `"${grp.name}" has only ${grp.subjectIds.length} options; min/max cannot exceed available options.`,
        })
        return
      }
    }

    saveBatchSubjectConfig({
      batchId: selectedBatchId,
      compulsorySubjectIds: compulsoryIds,
      optionalGroups: optionalGroups.map((g) => ({ ...g, name: g.name.trim() })),
    })
    toast({
      variant: 'success',
      title: 'Subject rules saved',
      description: 'Compulsory subjects and optional groups updated for this batch.',
    })
  }

  const handleCopyConfig = () => {
    if (!copySourceBatchId || !selectedBatchId || copySourceBatchId === selectedBatchId) return
    const ok = copyBatchSubjectConfig(copySourceBatchId, selectedBatchId)
    if (ok) {
      toast({ variant: 'success', title: 'Rules copied', description: 'Batch subject configuration applied.' })
      setCopySourceBatchId('')
    }
  }

  const openCreateSubject = () => {
    setEditingSubject(null)
    setSubName('')
    setSubCode('')
    setSubDesc('')
    setSubActive(true)
    setSubModalOpen(true)
  }

  const openEditSubject = (sub: Subject) => {
    setEditingSubject(sub)
    setSubName(sub.name)
    setSubCode(sub.code)
    setSubDesc(sub.description ?? '')
    setSubActive(sub.isActive)
    setSubModalOpen(true)
  }

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subName.trim() || !subCode.trim()) {
      toast({ variant: 'error', title: 'Missing fields', description: 'Subject name and code are required.' })
      return
    }
    if (editingSubject) {
      updateSubject({
        ...editingSubject,
        name: subName.trim(),
        code: subCode.trim().toUpperCase(),
        description: subDesc.trim(),
        isActive: subActive,
      })
      toast({ variant: 'success', title: 'Subject updated', description: `${subName.trim()} saved.` })
    } else {
      addSubject({
        name: subName.trim(),
        code: subCode.trim().toUpperCase(),
        description: subDesc.trim(),
        isActive: subActive,
      })
      toast({ variant: 'success', title: 'Subject added', description: `${subName.trim()} added to catalog.` })
    }
    setSubModalOpen(false)
  }

  const selectedBatch = state.batches.find((b) => b.id === selectedBatchId)

  return (
    <div className="space-y-6">
      <Tabs defaultValue="rules">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <TabsList>
            <TabsTrigger value="rules">Batch Subject Rules</TabsTrigger>
            <TabsTrigger value="catalog">Master Subject Catalog ({state.subjects.length})</TabsTrigger>
          </TabsList>
          <Button variant="outline" size="sm" onClick={openCreateSubject}>
            <Plus className="h-3.5 w-3.5" /> Add Master Subject
          </Button>
        </div>

        {/* Tab 1: Flexible Batch Subject Rules */}
        <TabsContent value="rules" className="space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 pt-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel>Select Batch to Configure</FieldLabel>
                  <SelectInput
                    value={selectedBatchId}
                    onChange={(e) => setSelectedBatchId(e.target.value)}
                  >
                    {state.batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {getBatchDisplayName(b, state)} ({b.code})
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <FieldLabel>Copy Rules From Another Batch</FieldLabel>
                    <SelectInput
                      value={copySourceBatchId}
                      onChange={(e) => setCopySourceBatchId(e.target.value)}
                    >
                      <option value="">Select source batch...</option>
                      {state.batches
                        .filter((b) => b.id !== selectedBatchId)
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {getBatchDisplayName(b, state)}
                          </option>
                        ))}
                    </SelectInput>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!copySourceBatchId}
                    onClick={handleCopyConfig}
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </Button>
                </div>
              </div>

              <Button variant="primary" onClick={handleSaveConfig}>
                <Save className="h-4 w-4" /> Save Batch Rules
              </Button>
            </CardContent>
          </Card>

          {!selectedBatch ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No batch selected"
              description="Create a batch in Courses & Batches first."
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Compulsory Subjects */}
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Compulsory Subjects</CardTitle>
                  <CardDescription>
                    Automatically assigned to every student enrolling in{' '}
                    <span className="font-medium text-[#172033]">
                      {getBatchDisplayName(selectedBatch, state)}
                    </span>
                    .
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {activeSubjects.map((sub) => {
                    const checked = compulsoryIds.includes(sub.id)
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleCompulsory(sub.id)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer',
                          checked
                            ? 'border-[#2563EB] bg-blue-50/70 text-[#17365D]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <div>
                          <span className="font-medium">{sub.name}</span>
                          <span className="ml-2 text-xs text-slate-400">({sub.code})</span>
                        </div>
                        <div
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded border',
                            checked
                              ? 'border-[#2563EB] bg-[#2563EB] text-white'
                              : 'border-slate-300 bg-white'
                          )}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </div>
                      </button>
                    )
                  })}
                </CardContent>
              </Card>

              {/* Optional Subject Groups */}
              <div className="space-y-4 lg:col-span-7">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                      <CardTitle>Optional Subject Groups</CardTitle>
                      <CardDescription>
                        Configure flexible choice groups with min/max selection rules.
                      </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={addOptionalGroup}>
                      <Plus className="h-3.5 w-3.5" /> Add Group
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {optionalGroups.length === 0 ? (
                      <EmptyState
                        icon={<BookOpen className="h-5 w-5" />}
                        title="No optional groups configured"
                        description="Click 'Add Group' to define elective combinations (e.g., SP vs Mathematics, or Marathi vs Hindi)."
                      />
                    ) : (
                      optionalGroups.map((grp) => (
                        <div
                          key={grp.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-end gap-3">
                            <div className="min-w-[200px] flex-1">
                              <FieldLabel required>Group Name</FieldLabel>
                              <Input
                                value={grp.name}
                                onChange={(e) => updateGroup(grp.id, { name: e.target.value })}
                                placeholder="e.g., Optional Group 1"
                              />
                            </div>
                            <div className="w-24">
                              <FieldLabel>Min Select</FieldLabel>
                              <Input
                                type="number"
                                min={0}
                                max={Math.max(1, grp.subjectIds.length)}
                                value={grp.minSelect}
                                onChange={(e) =>
                                  updateGroup(grp.id, {
                                    minSelect: Math.max(0, Number.parseInt(e.target.value || '0', 10)),
                                  })
                                }
                              />
                            </div>
                            <div className="w-24">
                              <FieldLabel>Max Select</FieldLabel>
                              <Input
                                type="number"
                                min={1}
                                max={Math.max(1, grp.subjectIds.length)}
                                value={grp.maxSelect}
                                onChange={(e) =>
                                  updateGroup(grp.id, {
                                    maxSelect: Math.max(1, Number.parseInt(e.target.value || '1', 10)),
                                  })
                                }
                              />
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeGroup(grp.id)}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              title="Remove Group"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          <div>
                            <FieldLabel>Available Options (select subjects for this group)</FieldLabel>
                            <div className="flex flex-wrap gap-2">
                              {activeSubjects.map((sub) => {
                                const isCompulsory = compulsoryIds.includes(sub.id)
                                const inGroup = grp.subjectIds.includes(sub.id)
                                return (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    disabled={isCompulsory}
                                    onClick={() => toggleGroupSubject(grp.id, sub.id)}
                                    className={cn(
                                      'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                                      isCompulsory && 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400',
                                      !isCompulsory && inGroup && 'border-[#2563EB] bg-[#2563EB] text-white',
                                      !isCompulsory && !inGroup && 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                    )}
                                  >
                                    {sub.name} ({sub.code})
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-500">
                            Rule preview: Students must choose{' '}
                            {grp.minSelect === grp.maxSelect
                              ? `exactly ${grp.minSelect}`
                              : `between ${grp.minSelect} and ${grp.maxSelect}`}{' '}
                            subject(s) from {grp.subjectIds.length} available option(s).
                          </p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Tab 2: Master Subject Catalog */}
        <TabsContent value="catalog">
          <Card>
            <CardHeader>
              <CardTitle>Master Subject Catalog</CardTitle>
              <CardDescription>
                Reusable subjects available across Commerce, Science, and any custom stream.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Code</th>
                      <th className="px-5 py-3">Subject Name</th>
                      <th className="px-5 py-3">Description</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.subjects.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3">
                          <Badge variant="navy">{sub.code}</Badge>
                        </td>
                        <td className="px-5 py-3 font-medium text-[#172033]">{sub.name}</td>
                        <td className="px-5 py-3 text-xs text-slate-500">
                          {sub.description || '—'}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant={sub.isActive ? 'success' : 'default'}>
                            {sub.isActive ? 'Active' : 'Archived'}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Button variant="ghost" size="sm" onClick={() => openEditSubject(sub)}>
                            <Edit2 className="h-3.5 w-3.5" /> Edit
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Master Subject Modal */}
      <Dialog open={subModalOpen} onOpenChange={setSubModalOpen}>
        <DialogContent maxWidthClass="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingSubject ? 'Edit Subject' : 'Add Master Subject'}</DialogTitle>
            <DialogDescription>
              Subjects can be assigned as compulsory or optional in any batch.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveSubject}>
            <DialogBody className="space-y-3">
              <div>
                <FieldLabel required>Subject Name</FieldLabel>
                <Input
                  placeholder="e.g., Psychology"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel required>Subject Code</FieldLabel>
                <Input
                  placeholder="e.g., PSY"
                  value={subCode}
                  onChange={(e) => setSubCode(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <Input
                  placeholder="Short syllabus note"
                  value={subDesc}
                  onChange={(e) => setSubDesc(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={subActive}
                  onChange={(e) => setSubActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Subject is active
              </label>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSubModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingSubject ? 'Save Subject' : 'Add Subject'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
