'use client'

import { useMemo, useState } from 'react'
import { Material, MovementType } from '@/lib/types'
import { getMaterialStatus } from '@/lib/materials'
import { formatCurrency } from '@/lib/utils-format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Package, PackagePlus, AlertTriangle, Search, ArrowLeftRight, Pencil, Trash2 } from 'lucide-react'
import { MaterialModal, MaterialFormData } from './material-modal'
import { StockMovementModal } from './stock-movement-modal'

interface InventoryViewProps {
  materials: Material[]
  onAddMaterial: (data: MaterialFormData) => Promise<void>
  onEditMaterial: (id: string, data: MaterialFormData) => Promise<void>
  onDeleteMaterial: (id: string) => Promise<void>
  onMovement: (materialId: string, data: { type: MovementType; quantity: number; reason: string }) => Promise<void>
}

const statusConfig: Record<string, { label: string; dot: string; className: string }> = {
  ok: { label: 'OK', dot: 'bg-emerald-500', className: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70' },
  low: { label: 'Baixo', dot: 'bg-amber-500', className: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70' },
  out: { label: 'Esgotado', dot: 'bg-red-500', className: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200/70' }
}

const ALL_CATEGORIES = '__all__'

export function InventoryView({ materials, onAddMaterial, onEditMaterial, onDeleteMaterial, onMovement }: InventoryViewProps) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)
  const [movementMaterial, setMovementMaterial] = useState<Material | null>(null)
  const [deleteMaterial, setDeleteMaterial] = useState<Material | null>(null)

  const categories = useMemo(() => {
    const set = new Set<string>()
    materials.forEach((material) => set.add(material.category || 'Geral'))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [materials])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return materials.filter((material) => {
      const matchesCategory = categoryFilter === ALL_CATEGORIES || material.category === categoryFilter
      const matchesSearch =
        !term ||
        material.name.toLowerCase().includes(term) ||
        material.category.toLowerCase().includes(term) ||
        material.supplier.toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [materials, search, categoryFilter])

  const totalItems = materials.length
  const lowCount = materials.filter((material) => getMaterialStatus(material) !== 'ok').length
  const totalValue = materials.reduce((sum, material) => sum + material.quantity * material.unitCost, 0)

  const handleAddClick = () => {
    setEditingMaterial(null)
    setIsModalOpen(true)
  }

  const handleEditClick = (material: Material) => {
    setEditingMaterial(material)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingMaterial(null)
  }

  const handleModalSave = async (data: MaterialFormData) => {
    if (editingMaterial) {
      await onEditMaterial(editingMaterial.id, data)
    } else {
      await onAddMaterial(data)
    }
  }

  return (
    <div className="space-y-5">
      {/* Scarlet 3-Card Bento Header */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="scarlet-hero-gradient relative overflow-hidden rounded-[26px] p-6 text-white shadow-[0_12px_32px_rgba(0,87,255,0.2)] lg:col-span-6">
          <p className="text-sm font-medium text-white/85">Valor total em estoque</p>
          <p className="mt-2 text-4xl font-light tracking-tight tabular-nums">
            {formatCurrency(totalValue)}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.slice(0, 4).map((cat) => (
              <span key={cat} className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-md">
                {cat}
              </span>
            ))}
          </div>
        </div>

        <div className="scarlet-card flex flex-col justify-between rounded-[26px] p-5 lg:col-span-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <Package className="h-4 w-4 text-slate-600" />
            <span>Total de itens</span>
          </div>
          <p className="my-3 text-4xl font-light tracking-tight text-[#0b0f17] tabular-nums">
            {String(totalItems).padStart(2, '0')}
          </p>
          <p className="text-xs text-slate-600">{categories.length} categorias ativas</p>
        </div>

        <div className="scarlet-orb-card flex flex-col justify-between rounded-[26px] p-5 text-white shadow-[0_12px_32px_rgba(0,94,255,0.2)] lg:col-span-3">
          <div className="flex items-center gap-2 text-sm font-medium text-white/95">
            <AlertTriangle className="h-4 w-4 text-white/90" />
            <span>Em falta / baixa</span>
          </div>
          <p className="my-3 text-4xl font-light tracking-tight tabular-nums">
            {String(lowCount).padStart(2, '0')}
          </p>
          <p className="text-xs text-white/85">
            {lowCount > 0 ? 'Reposição recomendada' : 'Todos os níveis normais'}
          </p>
        </div>
      </div>

      {/* Main Inventory Table Card */}
      <div className="scarlet-card rounded-[26px] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Package className="h-4 w-4 text-slate-600" />
            <h2 className="text-base font-semibold text-[#0b0f17]">Materiais em estoque</h2>
            <span className="rounded-full bg-[#f1f5fb] px-2.5 py-0.5 text-xs font-medium text-slate-500">
              {filtered.length}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative sm:w-60">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Buscar materiais por nome, categoria ou fornecedor"
                placeholder="Nome, categoria ou fornecedor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 rounded-full border-slate-200/90 bg-[#f4f7fc] pl-10 text-sm focus-visible:bg-white focus-visible:ring-[#0057ff]"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger aria-label="Filtrar materiais por categoria" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4 sm:w-44">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value={ALL_CATEGORIES}>Todas categorias</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={handleAddClick}
              className="h-10 rounded-full bg-[#0b0f17] px-5 text-sm font-medium text-white shadow-[0_6px_18px_rgba(11,15,23,0.16)] hover:bg-[#1a2234]"
            >
              <PackagePlus className="mr-1.5 h-4 w-4" />
              Novo Material
            </Button>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="mt-5 space-y-2.5 md:hidden">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f9fd] p-6 text-center text-sm text-slate-600">
              Nenhum material encontrado
            </div>
          ) : (
            filtered.map((material) => {
              const status = getMaterialStatus(material)
              const cfg = statusConfig[status]
              return (
                <div key={material.id} className="rounded-2xl bg-[#f7f9fd] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0b0f17]">{material.name}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{material.category} · {material.supplier || 'Sem fornecedor'}</p>
                    </div>
                    <Badge className={`${cfg.className} rounded-full border-0 px-2.5 py-0.5 text-xs font-medium`}>
                      <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      {cfg.label}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-sm text-[#0b0f17] tabular-nums">
                      <span className="font-semibold">{material.quantity}</span> {material.unit}
                      <span className="text-slate-600"> · mín. {material.minQuantity}</span>
                    </p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Movimentar estoque de ${material.name}`} onClick={() => setMovementMaterial(material)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]">
                        <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Editar ${material.name}`} onClick={() => handleEditClick(material)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]">
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Excluir ${material.name}`} onClick={() => setDeleteMaterial(material)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Desktop table */}
        <div className="mt-5 hidden overflow-hidden rounded-2xl border border-slate-100 md:block">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100 bg-[#f7f9fd] hover:bg-[#f7f9fd]">
                <TableHead className="text-xs font-semibold text-slate-600">Material</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Categoria</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Estoque</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Mínimo</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Custo unit.</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Status</TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-600">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-slate-600">
                    Nenhum material encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((material) => {
                  const status = getMaterialStatus(material)
                  const cfg = statusConfig[status]
                  return (
                    <TableRow key={material.id} className="border-slate-100/80 transition-colors hover:bg-[#f7faff]">
                      <TableCell>
                        <p className="font-medium text-[#0b0f17]">{material.name}</p>
                        {material.supplier && (
                          <span className="block text-xs text-slate-600">{material.supplier}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="rounded-full bg-[#f1f5fb] px-2.5 py-1 text-xs font-medium text-slate-600">
                          {material.category}
                        </span>
                      </TableCell>
                      <TableCell className="font-semibold text-[#0b0f17] tabular-nums">
                        {material.quantity} {material.unit}
                      </TableCell>
                      <TableCell className="text-sm text-slate-500 tabular-nums">{material.minQuantity}</TableCell>
                      <TableCell className="text-sm text-slate-600 tabular-nums">
                        {material.unitCost ? formatCurrency(material.unitCost) : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${cfg.className} rounded-full border-0 px-3 py-1 text-xs font-medium`}>
                          <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button variant="ghost" size="icon" aria-label={`Movimentar estoque de ${material.name}`} onClick={() => setMovementMaterial(material)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]">
                            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label={`Editar ${material.name}`} onClick={() => handleEditClick(material)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]">
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label={`Excluir ${material.name}`} onClick={() => setDeleteMaterial(material)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600">
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <MaterialModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        initialData={editingMaterial}
      />

      <StockMovementModal
        isOpen={!!movementMaterial}
        onClose={() => setMovementMaterial(null)}
        material={movementMaterial}
        onSave={onMovement}
      />

      <AlertDialog open={!!deleteMaterial} onOpenChange={() => setDeleteMaterial(null)}>
        <AlertDialogContent className="rounded-[24px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <span className="font-semibold">{deleteMaterial?.name}</span>? O histórico de movimentações também será removido. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  if (deleteMaterial) await onDeleteMaterial(deleteMaterial.id)
                  setDeleteMaterial(null)
                } catch {
                  // Error toast handled by parent
                }
              }}
              className="rounded-full bg-red-500 hover:bg-red-600"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
