'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { View, Payment, Expense, Material, MovementType } from '@/lib/types'
import { getMaterialStatus } from '@/lib/materials'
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

  const lowStockCount = useMemo(
    () => materials.filter((material) => getMaterialStatus(material) !== 'ok').length,
    [materials]
  )

  const withProcessing = async (message: string, action: () => Promise<void> | void) => {
    setProcessingMessage(message)
    try {
      await Promise.all([
        Promise.resolve(action()),
        new Promise((resolve) => setTimeout(resolve, 400))
      ])
    } finally {
      setProcessingMessage(null)
    }
  }

  const refreshData = useCallback(async () => {
    try {
      const [paymentsRes, expensesRes, materialsRes] = await Promise.all([
        fetch(`/api/payments?month=${currentMonth}&year=${currentYear}`),
        fetch(`/api/expenses?month=${currentMonth}&year=${currentYear}`),
        fetch('/api/materials')
      ])

      if (paymentsRes.ok && expensesRes.ok) {
        const [paymentsData, expensesData] = await Promise.all([
          paymentsRes.json(),
          expensesRes.json()
        ])
        setPayments(paymentsData)
        setExpenses(expensesData)
      }

      if (materialsRes.ok) {
        const materialsData = await materialsRes.json()
        setMaterials(materialsData)
      }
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

        if (!paymentsRes.ok || !expensesRes.ok) {
          throw new Error('Falha ao carregar dados do backend')
        }

        const [paymentsData, expensesData] = await Promise.all([
          paymentsRes.json(),
          expensesRes.json()
        ])

        setPayments(paymentsData)
        setExpenses(expensesData)

        if (materialsRes.ok) {
          const materialsData = await materialsRes.json()
          setMaterials(materialsData)
        } else {
          console.warn('Aba de estoque indisponível no momento (status ' + materialsRes.status + ')')
          setMaterials([])
        }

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

  const handleQuickAction = (action: 'payment' | 'expense' | 'inventory' | 'reports') => {
    if (action === 'payment') setCurrentView('payments')
    else if (action === 'expense') setCurrentView('expenses')
    else if (action === 'inventory') setCurrentView('inventory')
    else setCurrentView('reports')
  }

  return (
    <div className="scarlet-canvas min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#0b0f17] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>
      <ProcessingOverlay message={processingMessage} />
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onLogout={onLogout}
        lowStockCount={lowStockCount}
      />

      <main id="main-content" tabIndex={-1} className="min-h-screen outline-none lg:ml-[256px]">
        <div className="mx-auto max-w-[1360px] px-4 pt-18 pb-10 sm:px-6 lg:px-8 lg:pt-8">
          {currentView !== 'dashboard' && (
            <header className="apple-fade-up mb-6">
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b0f17]">
                {currentView === 'payments' && 'Pacientes & Pagamentos'}
                {currentView === 'expenses' && 'Despesas'}
                {currentView === 'inventory' && 'Controle de Estoque'}
                {currentView === 'reports' && 'Relatórios'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {currentView === 'payments' && 'Acompanhe recebimentos, métodos de pagamento e histórico de pacientes.'}
                {currentView === 'expenses' && 'Registre e controle os custos operacionais do consultório.'}
                {currentView === 'inventory' && 'Monitore níveis mínimos, reposições e valor em estoque.'}
                {currentView === 'reports' && 'Gere planilhas mensais prontas para fechamento contábil.'}
              </p>
            </header>
          )}

          {loading ? (
            <div role="status" aria-live="polite" className="scarlet-card rounded-[26px] p-12 text-center text-slate-600">
              Carregando dados do consultório...
            </div>
          ) : (
            <div key={currentView} className="apple-fade-up">
              {currentView === 'dashboard' && (
                <DashboardView
                  payments={payments}
                  materials={materials}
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
              {currentView === 'reports' && <ReportsView />}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
