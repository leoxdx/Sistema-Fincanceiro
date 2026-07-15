'use client'

import { useMemo, useState } from 'react'
import { Material, MovementType } from '@/lib/types'
import { getMaterialStatus } from '@/lib/materials'
import { formatCurrency } from '@/lib/utils-format'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Package, PackagePlus, AlertTriangle, DollarSign, Search, ArrowLeftRight, Pencil, Trash2 } from 'lucide-react'
import { MaterialModal, MaterialFormData } from './material-modal'
import { StockMovementModal } from './stock-movement-modal'

interface InventoryViewProps {
  materials: Material[]
  onAddMaterial: (data: MaterialFormData) => Promise<void>
  onEditMaterial: (id: string, data: MaterialFormData) => Promise<void>
  onDeleteMaterial: (id: string) => Promise<void>
  onMovement: (materialId: string, data: { type: MovementType; quantity: number; reason: string }) => Promise<void>
}

const statusConfig: Record<string, { label: string; className: string }> = {
  ok: { label: 'OK', className: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' },
  low: { label: 'Baixo', className: 'bg-amber-100 text-amber-700 hover:bg-amber-100' },
  out: { label: 'Esgotado', className: 'bg-red-100 text-red-700 hover:bg-red-100' }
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

  const summaryCards = [
    { label: 'Total de itens', value: String(totalItems), icon: <Package className="h-5 w-5" />, color: 'text-primary bg-primary/10' },
    { label: 'Itens em falta/baixa', value: String(lowCount), icon: <AlertTriangle className="h-5 w-5" />, color: 'text-amber-600 bg-amber-100' },
    { label: 'Valor em estoque', value: formatCurrency(totalValue), icon: <DollarSign className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-100' }
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="bg-white shadow-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${card.color}`}>
                {card.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-zinc-500">{card.label}</p>
                <p className="truncate text-xl font-bold text-zinc-800">{card.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <div className="min-w-0 space-y-2">
              <Label className="text-sm text-zinc-600">Buscar</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  placeholder="Nome, categoria ou fornecedor..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-zinc-50 pl-9"
                />
              </div>
            </div>
            <div className="min-w-0 space-y-2 sm:w-48">
              <Label className="text-sm text-zinc-600">Categoria</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_CATEGORIES}>Todas</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAddClick} className="bg-primary hover:bg-primary/90">
              <PackagePlus className="mr-2 h-4 w-4" />
              Novo Material
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-zinc-800">Materiais em Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile cards */}
          <div className="md:hidden">
            {filtered.length === 0 ? (
              <div className="rounded-md border border-zinc-200 p-5 text-center text-sm text-zinc-500">
                Nenhum material encontrado
              </div>
            ) : (
              <div className="overflow-hidden rounded-md border border-zinc-200">
                {filtered.map((material) => {
                  const status = getMaterialStatus(material)
                  return (
                    <div key={material.id} className="border-b border-zinc-100 bg-white px-3 py-3 last:border-b-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-800">{material.name}</p>
                          <p className="mt-0.5 text-xs text-zinc-500">{material.category}</p>
                        </div>
                        <Badge className={statusConfig[status].className}>{statusConfig[status].label}</Badge>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm text-zinc-700">
                          <span className="font-semibold">{material.quantity}</span> {material.unit}
                          <span className="text-zinc-400"> / mín. {material.minQuantity}</span>
                        </p>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" aria-label="Movimentar" onClick={() => setMovementMaterial(material)} className="h-8 w-8 text-zinc-500 hover:bg-primary/10 hover:text-primary">
                            <ArrowLeftRight className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => handleEditClick(material)} className="h-8 w-8 text-zinc-500 hover:bg-primary/10 hover:text-primary">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => setDeleteMaterial(material)} className="h-8 w-8 text-zinc-500 hover:bg-red-50 hover:text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden rounded-lg border border-zinc-200 md:block md:overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                  <TableHead className="font-semibold text-zinc-700">Material</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Categoria</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Estoque</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Mínimo</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Custo unit.</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Status</TableHead>
                  <TableHead className="text-right font-semibold text-zinc-700">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-zinc-500">
                      Nenhum material encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((material) => {
                    const status = getMaterialStatus(material)
                    return (
                      <TableRow key={material.id} className="transition-colors hover:bg-zinc-50">
                        <TableCell className="font-medium text-zinc-800">
                          {material.name}
                          {material.supplier && <span className="block text-xs font-normal text-zinc-400">{material.supplier}</span>}
                        </TableCell>
                        <TableCell className="text-zinc-600">{material.category}</TableCell>
                        <TableCell className="font-semibold text-zinc-800">{material.quantity} {material.unit}</TableCell>
                        <TableCell className="text-zinc-500">{material.minQuantity}</TableCell>
                        <TableCell className="text-zinc-600">{material.unitCost ? formatCurrency(material.unitCost) : '—'}</TableCell>
                        <TableCell>
                          <Badge className={statusConfig[status].className}>{statusConfig[status].label}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" aria-label="Movimentar" onClick={() => setMovementMaterial(material)} className="h-8 w-8 text-zinc-500 hover:bg-primary/10 hover:text-primary">
                              <ArrowLeftRight className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => handleEditClick(material)} className="h-8 w-8 text-zinc-500 hover:bg-primary/10 hover:text-primary">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => setDeleteMaterial(material)} className="h-8 w-8 text-zinc-500 hover:bg-red-50 hover:text-red-500">
                              <Trash2 className="h-4 w-4" />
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
        </CardContent>
      </Card>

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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <span className="font-semibold">{deleteMaterial?.name}</span>? O histórico de movimentações também será removido. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  if (deleteMaterial) {
                    await onDeleteMaterial(deleteMaterial.id)
                  }
                  setDeleteMaterial(null)
                } catch {
                  // Error toast is handled by the parent action.
                }
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
