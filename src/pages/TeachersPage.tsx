import * as React from 'react'
import { Edit2, Mail, Phone, Plus, UserCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldLabel, Input, SelectInput } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { cn, formatDate, getTodayISO } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { Teacher } from '@/types/domain'
import { getBatchDisplayName } from '@/utils/analytics'

export function TeachersPage() {
  const { state, saveTeacher } = useAppStore()
  const { toast } = useToast()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Teacher | null>(null)
  const [fullName, setFullName] = React.useState('')
  const [employeeCode, setEmployeeCode] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [qualification, setQualification] = React.useState('')
  const [joiningDate, setJoiningDate] = React.useState(getTodayISO())
  const [status, setStatus] = React.useState<'Active' | 'Inactive'>('Active')
  const [subjectIds, setSubjectIds] = React.useState<string[]>([])
  const [batchIds, setBatchIds] = React.useState<string[]>([])

  const openCreate = () => {
    setEditing(null)
    setFullName('')
    setEmployeeCode(`KCC-T${String(state.teachers.length + 1).padStart(2, '0')}`)
    setPhone('')
    setEmail('')
    setQualification('')
    setJoiningDate(getTodayISO())
    setStatus('Active')
    setSubjectIds([])
    setBatchIds([])
    setModalOpen(true)
  }

  const openEdit = (t: Teacher) => {
    setEditing(t)
    setFullName(t.fullName)
    setEmployeeCode(t.employeeCode)
    setPhone(t.phone)
    setEmail(t.email)
    setQualification(t.qualification)
    setJoiningDate(t.joiningDate)
    setStatus(t.status)
    setSubjectIds([...t.subjectIds])
    setBatchIds([...t.batchIds])
    setModalOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !phone.trim()) {
      toast({ variant: 'error', title: 'Missing fields', description: 'Teacher name and phone are required.' })
      return
    }
    saveTeacher({
      id: editing?.id,
      employeeCode: employeeCode.trim(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      qualification: qualification.trim(),
      joiningDate,
      status,
      subjectIds,
      batchIds,
    })
    toast({
      variant: 'success',
      title: editing ? 'Teacher updated' : 'Teacher added',
      description: `${fullName.trim()} saved.`,
    })
    setModalOpen(false)
  }

  const toggleId = (list: string[], id: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]))
  const batchMap = new Map(state.batches.map((b) => [b.id, b]))

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#172033]">
            Faculty & Subject Assignments ({state.teachers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Manage coaching institute faculty, qualifications, and assigned batches
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Teacher
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {state.teachers.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="navy">{t.employeeCode}</Badge>
                    <Badge variant={t.status === 'Active' ? 'success' : 'default'}>
                      {t.status}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#172033]">{t.fullName}</h3>
                  <p className="text-xs text-slate-500">{t.qualification || 'Faculty'}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{t.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{t.email || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                  <span>Joined {formatDate(t.joiningDate)}</span>
                </div>
              </div>

              <div>
                <p className="mb-1 text-[11px] font-semibold text-slate-500">Subjects</p>
                <div className="flex flex-wrap gap-1">
                  {t.subjectIds.map((id) => (
                    <Badge key={id} variant="blue">
                      {subjectMap.get(id)?.code ?? id}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 text-[11px] font-semibold text-slate-500">
                  Batches ({t.batchIds.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {t.batchIds.map((id) => (
                    <Badge key={id} variant="default">
                      {batchMap.get(id)?.code ?? id}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add / Edit Teacher Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent maxWidthClass="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
            <DialogDescription>Assign subjects and batches for faculty workload.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave}>
            <DialogBody className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <FieldLabel required>Full Name</FieldLabel>
                  <Input
                    placeholder="e.g., Prof. Sandeep Joshi"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Employee Code</FieldLabel>
                  <Input
                    value={employeeCode}
                    onChange={(e) => setEmployeeCode(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Phone</FieldLabel>
                  <Input
                    placeholder="+91 98200 20XXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Email</FieldLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Qualification</FieldLabel>
                  <Input
                    placeholder="M.Sc, B.Ed"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Joining Date</FieldLabel>
                  <Input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Status</FieldLabel>
                  <SelectInput
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </SelectInput>
                </div>
              </div>

              <div>
                <FieldLabel>Assigned Subjects</FieldLabel>
                <div className="flex flex-wrap gap-1.5">
                  {state.subjects.map((sub) => {
                    const active = subjectIds.includes(sub.id)
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleId(subjectIds, sub.id, setSubjectIds)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer',
                          active
                            ? 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        {sub.name} ({sub.code})
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <FieldLabel>Assigned Batches</FieldLabel>
                <div className="flex flex-wrap gap-1.5">
                  {state.batches.map((b) => {
                    const active = batchIds.includes(b.id)
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleId(batchIds, b.id, setBatchIds)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer',
                          active
                            ? 'border-[#17365D] bg-[#17365D] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        {getBatchDisplayName(b, state)}
                      </button>
                    )
                  })}
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Teacher
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
