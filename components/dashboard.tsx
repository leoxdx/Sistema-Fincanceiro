'use client'

import { useState, useEffect, useCallback } from 'react'
import { View, Payment, Expense, Material, MovementType } from '@/lib/types'
import { Sidebar } from './sidebar'
import { DashboardView } from './dashboard-view'
import { PaymentsView } from './payments-view'
import { ExpensesView } from './expenses-view'
import { InventoryView } from './inventory-view'
import { MaterialFormData } from './material-modal'
import { ReportsView } from './reports-view'
import { ProcessingOverlay } from '@/components/ui/processing-overlay'
import { toast } from 'sonner'

interface DashboardProps {
  onLogout: () => void
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [payments, setPayments] = useState<Payment[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [processingMessage, setProcessingMessage] = useState<string | null>(null)
  const [currentMonth, setCurrentMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [currentYear, setCurrentYear] = useState(String(new Date().getFullYear()))

  const withProcessing = async (message: string, action: () => Promise<void> | void) => {
    setProcessingMessage(message)
    try {
      await Promise.all([
        Promise.resolve(action()),
        new Promise((resolve) => setTimeout(resolve, 450))
      ])
    } finally {
      setProcessingMessage(null)
    }
  }

  // Rebusca silenciosa dos dados do mês/ano selecionado (sem overlay de loading).
  // Usada para manter as telas em sincronia quando outra pessoa lança algo.
  const refreshData = useCallback(async () => {
    try {
      const [paymentsRes, expensesRes, materialsRes] = await Promise.all([
        fetch(`/api/payments?month=${currentMonth}&year=${currentYear}`),
        fetch(`/api/expenses?month=${currentMonth}&year=${currentYear}`),
        fetch('/api/materials')
      ])

      if (!paymentsRes.ok || !expensesRes.ok || !materialsRes.ok) return

      const [paymentsData, expensesData, materialsData] = await Promise.all([
        paymentsRes.json(),
        expensesRes.json(),
        materialsRes.json()
      ])

      setPayments(paymentsData)
      setExpenses(expensesData)
      setMaterials(materialsData)
    } catch (error) {
      console.error(error)
    }
  }, [currentMonth, currentYear])

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const month = String(new Date().getMonth() + 1).padStart(2, '0')
        const year = String(new Date().getFullYear())

        const [paymentsRes, expensesRes, materialsRes] = await Promise.all([
          fetch(`/api/payments?month=${month}&year=${year}`),
          fetch(`/api/expenses?month=${month}&year=${year}`),
          fetch('/api/materials')
        ])

        if (!paymentsRes.ok || !expensesRes.ok || !materialsRes.ok) {
          throw new Error('Falha ao carregar dados do backend')
        }

        const [paymentsData, expensesData, materialsData] = await Promise.all([
          paymentsRes.json(),
          expensesRes.json(),
          materialsRes.json()
        ])

        setPayments(paymentsData)
        setExpenses(expensesData)
        setMaterials(materialsData)
        setCurrentMonth(month)
        setCurrentYear(year)
      } catch (error) {
        console.error(error)
        toast.error('Não foi possível carregar os dados do backend.')
      } finally {
        setLoading(false)
      }
    }

    loadInitialData()
  }, [])

  // Mantém os dados atualizados sem precisar dar F5:
  // - quando a pessoa volta para a aba/janela
  // - em background a cada 30s (só com a aba visível, para não gastar à toa)
  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshData()
      }
    }

    window.addEventListener('focus', refreshIfVisible)
    document.addEventListener('visibilitychange', refreshIfVisible)
    const interval = setInterval(refreshIfVisible, 30000)

    return () => {
      window.removeEventListener('focus', refreshIfVisible)
      document.removeEventListener('visibilitychange', refreshIfVisible)
      clearInterval(interval)
    }
  }, [refreshData])

  const handleAddPayment = async (payment: Omit<Payment, 'id'>) => {
    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment)
      })

      if (!response.ok) {
        throw new Error('Não foi possível salvar o pagamento')
      }

      const newPayment = await response.json()
      setPayments((current) => [newPayment, ...current])
      toast.success('Pagamento salvo com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao salvar o pagamento.')
      throw error
    }
  }

  const handleEditPayment = async (payment: Payment) => {
    try {
      const response = await fetch(`/api/payments/${payment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: payment.patientName,
          patientCpf: payment.patientCpf,
          amount: payment.amount,
          method: payment.method,
          date: payment.date
        })
      })

      if (!response.ok) {
        throw new Error('Não foi possível atualizar o pagamento')
      }

      const updatedPayment = await response.json()
      setPayments((current) => current.map((item) => item.id === updatedPayment.id ? updatedPayment : item))
      toast.success('Pagamento atualizado com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao atualizar o pagamento.')
      throw error
    }
  }

  const handleDeletePayment = async (id: string) => {
    try {
      const response = await fetch(`/api/payments/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Não foi possível excluir o pagamento')
      }

      setPayments((current) => current.filter((payment) => payment.id !== id))
      toast.success('Pagamento excluído com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao excluir o pagamento.')
      throw error
    }
  }

  const handleAddExpense = async (expense: Omit<Expense, 'id'>) => {
    try {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense)
      })

      if (!response.ok) {
        throw new Error('Não foi possível salvar a despesa')
      }

      const newExpense = await response.json()
      setExpenses((current) => [newExpense, ...current])
      toast.success('Despesa salva com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao salvar a despesa.')
      throw error
    }
  }

  const handleEditExpense = async (expense: Expense) => {
    try {
      const response = await fetch(`/api/expenses/${expense.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: expense.description,
          amount: expense.amount,
          date: expense.date
        })
      })

      if (!response.ok) {
        throw new Error('Não foi possível atualizar a despesa')
      }

      const updatedExpense = await response.json()
      setExpenses((current) => current.map((item) => item.id === updatedExpense.id ? updatedExpense : item))
      toast.success('Despesa atualizada com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao atualizar a despesa.')
      throw error
    }
  }

  const handleDeleteExpense = async (id: string) => {
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Não foi possível excluir a despesa')
      }

      setExpenses((current) => current.filter((expense) => expense.id !== id))
      toast.success('Despesa excluída com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao excluir a despesa.')
      throw error
    }
  }

  const handleAddMaterial = async (data: MaterialFormData) => {
    try {
      const response = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Não foi possível salvar o material')
      }

      const newMaterial = await response.json()
      setMaterials((current) => [...current, newMaterial].sort((a, b) => a.name.localeCompare(b.name)))
      toast.success('Material adicionado com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao salvar o material.')
      throw error
    }
  }

  const handleEditMaterial = async (id: string, data: MaterialFormData) => {
    try {
      const response = await fetch(`/api/materials/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Não foi possível atualizar o material')
      }

      const updated = await response.json()
      setMaterials((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)).sort((a, b) => a.name.localeCompare(b.name))
      )
      toast.success('Material atualizado com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao atualizar o material.')
      throw error
    }
  }

  const handleDeleteMaterial = async (id: string) => {
    try {
      const response = await fetch(`/api/materials/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Não foi possível excluir o material')
      }

      setMaterials((current) => current.filter((material) => material.id !== id))
      toast.success('Material excluído com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao excluir o material.')
      throw error
    }
  }

  const handleMovement = async (
    materialId: string,
    data: { type: MovementType; quantity: number; reason: string }
  ) => {
    try {
      const response = await fetch(`/api/materials/${materialId}/movements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        throw new Error(payload?.message ?? 'Não foi possível registrar a movimentação')
      }

      const { material } = await response.json()
      setMaterials((current) => current.map((item) => (item.id === material.id ? material : item)))
      toast.success(data.type === 'entrada' ? 'Entrada registrada!' : 'Saída registrada!')
    } catch (error) {
      console.error(error)
      toast.error(error instanceof Error ? error.message : 'Erro ao registrar a movimentação.')
      throw error
    }
  }

  const handlePaymentFilter = async (month: string, year: string) => {
    await withProcessing('Carregando pagamentos...', async () => {
      const response = await fetch(`/api/payments?month=${month}&year=${year}`)
      if (!response.ok) throw new Error('Falha ao carregar pagamentos')
      const data = await response.json()
      setPayments(data)
      setCurrentMonth(month)
      setCurrentYear(year)
    }).catch((error) => {
      console.error(error)
      toast.error('Erro ao carregar pagamentos.')
    })
  }

  const handleExpenseFilter = async (month: string, year: string) => {
    await withProcessing('Carregando despesas...', async () => {
      const response = await fetch(`/api/expenses?month=${month}&year=${year}`)
      if (!response.ok) throw new Error('Falha ao carregar despesas')
      const data = await response.json()
      setExpenses(data)
      setCurrentMonth(month)
      setCurrentYear(year)
    }).catch((error) => {
      console.error(error)
      toast.error('Erro ao carregar despesas.')
    })
  }

  const handleQuickAction = (action: 'payment' | 'expense') => {
    if (action === 'payment') {
      setCurrentView('payments')
    } else {
      setCurrentView('expenses')
    }
  }

  const handleLogout = () => {
    onLogout()
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <ProcessingOverlay message={processingMessage} />
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onLogout={handleLogout}
      />
      
      <main className="lg:ml-64 min-h-screen">
        <div className="p-4 lg:p-8 pt-16 lg:pt-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-zinc-800">
              {currentView === 'dashboard' && 'Painel'}
              {currentView === 'payments' && 'Pacientes'}
              {currentView === 'expenses' && 'Lançar Despesa'}
              {currentView === 'inventory' && 'Estoque'}
              {currentView === 'reports' && 'Exportar Relatórios'}
            </h1>
            <p className="text-zinc-500 mt-1">
              {currentView === 'dashboard' && 'Visão geral do seu consultório'}
              {currentView === 'payments' && 'Gerencie os pagamentos dos pacientes'}
              {currentView === 'expenses' && 'Registre as despesas do consultório'}
              {currentView === 'inventory' && 'Controle os materiais do consultório'}
              {currentView === 'reports' && 'Exporte relatórios para análise'}
            </p>
          </div>

          {loading ? (
            <div className="rounded-3xl bg-white p-10 text-center text-zinc-600 shadow-sm">
              Carregando dados do sistema...
            </div>
          ) : (
            <>
              {currentView === 'dashboard' && (
                <DashboardView
                  onQuickAction={handleQuickAction}
                  onProcessing={withProcessing}
                />
              )}
              {currentView === 'payments' && (
                <PaymentsView
                  payments={payments}
                  onAddPayment={handleAddPayment}
                  onEditPayment={handleEditPayment}
                  onDeletePayment={handleDeletePayment}
                  onFilterChange={handlePaymentFilter}
                  currentMonth={currentMonth}
                  currentYear={currentYear}
                />
              )}
              {currentView === 'expenses' && (
                <ExpensesView
                  expenses={expenses}
                  onAddExpense={handleAddExpense}
                  onEditExpense={handleEditExpense}
                  onDeleteExpense={handleDeleteExpense}
                  onFilterChange={handleExpenseFilter}
                />
              )}
              {currentView === 'inventory' && (
                <InventoryView
                  materials={materials}
                  onAddMaterial={handleAddMaterial}
                  onEditMaterial={handleEditMaterial}
                  onDeleteMaterial={handleDeleteMaterial}
                  onMovement={handleMovement}
                />
              )}
              {currentView === 'reports' && (
                <ReportsView />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
