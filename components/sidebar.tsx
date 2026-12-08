'use client'

import { View } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import {
  LayoutGrid,
  Users,
  Receipt,
  Package,
  FileSpreadsheet,
  Menu,
  X,
  LogOut,
  Building2,
  ChevronRight
} from 'lucide-react'

interface SidebarProps {
  currentView: View
  onViewChange: (view: View) => void
  isOpen: boolean
  onToggle: () => void
  onLogout: () => void
  lowStockCount?: number
}

const primaryNavItems: { view: View; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Visão Geral', icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
  { view: 'payments', label: 'Pacientes', icon: <Users className="h-[18px] w-[18px]" /> },
  { view: 'expenses', label: 'Despesas', icon: <Receipt className="h-[18px] w-[18px]" /> },
  { view: 'inventory', label: 'Estoque', icon: <Package className="h-[18px] w-[18px]" /> },
]

const secondaryNavItems: { view: View; label: string; icon: React.ReactNode }[] = [
  { view: 'reports', label: 'Relatórios', icon: <FileSpreadsheet className="h-[18px] w-[18px]" /> },
]

export function Sidebar({
  currentView,
  onViewChange,
  isOpen,
  onToggle,
  onLogout,
  lowStockCount = 0
}: SidebarProps) {
  const handleSelect = (view: View) => {
    onViewChange(view)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onToggle()
    }
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        aria-label={isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
        aria-expanded={isOpen}
        aria-controls="app-sidebar"
        className="apple-press fixed top-4 left-4 z-50 h-10 w-10 rounded-full border border-white/90 bg-white/90 shadow-[0_6px_20px_rgba(15,23,42,0.1)] backdrop-blur-xl hover:bg-white lg:hidden"
        onClick={onToggle}
      >
        {isOpen ? <X className="h-5 w-5 text-[#0b0f17]" aria-hidden="true" /> : <Menu className="h-5 w-5 text-[#0b0f17]" aria-hidden="true" />}
      </Button>

      {/* Mobile backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-950/25 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Apple Vibrancy Sidebar */}
      <aside
        id="app-sidebar"
        aria-label="Barra lateral de navegação"
        className={cn(
          'apple-sidebar fixed top-0 left-0 z-40 h-screen w-[256px] border-r border-slate-200/60 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col px-4 py-6">
          {/* Bespoke Lumina Brand Mark */}
          <div className="px-1.5">
            <BrandLogo size="sm" variant="blue" wordmarkClassName="text-[#0b0f17]" />
          </div>

          {/* Clinic workspace liquid-glass pill */}
          <div className="mt-5">
            <div className="flex items-center justify-between rounded-2xl border border-white/90 bg-white/88 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(15,23,42,0.04)] backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#eef5ff] to-[#dbeafe] text-[#0057ff] ring-1 ring-inset ring-white">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold tracking-[-0.01em] text-[#0b0f17]">
                    Lumina Odonto
                  </p>
                  <p className="flex items-center gap-1.5 truncate text-[11px] font-medium text-slate-600">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    Ambiente ativo
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Navegação principal" className="mt-6 flex-1 space-y-1">
            {primaryNavItems.map((item) => {
              const active = currentView === item.view
              const showBadge = item.view === 'inventory' && lowStockCount > 0
              return (
                <button
                  key={item.view}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleSelect(item.view)}
                  className={cn(
                    'apple-press flex w-full items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium',
                    active
                      ? 'bg-[#0b0f17] text-white shadow-[0_8px_20px_-4px_rgba(11,15,23,0.3)]'
                      : 'text-slate-700 hover:bg-white/85 hover:text-[#0b0f17]'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {showBadge && (
                    <span
                      aria-label={`${lowStockCount} itens em alerta`}
                      className={cn(
                        'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold',
                        active
                          ? 'bg-white/25 text-white'
                          : 'bg-[#dbeafe] text-[#0047cc]'
                      )}
                    >
                      {lowStockCount}
                    </span>
                  )}
                </button>
              )
            })}

            <div className="my-4 border-t border-slate-200/80" role="separator" />

            {secondaryNavItems.map((item) => {
              const active = currentView === item.view
              return (
                <button
                  key={item.view}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleSelect(item.view)}
                  className={cn(
                    'apple-press flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium',
                    active
                      ? 'bg-[#0b0f17] text-white shadow-[0_8px_20px_-4px_rgba(11,15,23,0.3)]'
                      : 'text-slate-700 hover:bg-white/85 hover:text-[#0b0f17]'
                  )}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Footer user pill + logout */}
          <div className="space-y-2 pt-4">
            <button
              type="button"
              onClick={onLogout}
              className="apple-press flex w-full items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:bg-red-50/90 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sair do sistema
            </button>

            <div className="flex items-center justify-between rounded-full border border-white/90 bg-white/90 py-2 pr-3 pl-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(15,23,42,0.04)] backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-2.5">
                <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe] text-xs font-semibold text-[#0047cc]">
                  AD
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#0b0f17]">Admin Demo</p>
                  <p className="truncate text-[11px] text-slate-600">demo@demo.com</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
