"use client"

import { useState, useEffect } from "react"
import { TicketCard } from "@/components/ticket-card"
import { TicketDetailView } from "@/components/ticket-detail-view"
import { EditTicketModal } from "@/components/edit-ticket-modal"
import { CreateUserModal } from "@/components/create-user-modal"
import { TicketSearchInput } from "@/components/ticket-search-input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Ticket, AlertCircle, Clock, CheckCircle, XCircle, Loader2, LogOut, UserPlus, Trash2 } from "lucide-react"
import { TicketFilters } from "@/components/ticket-filters"
import { useTicketSearch } from "@/hooks/use-ticket-search"
import { logoutAction } from "@/action/auth-action"
import { TicketListSkeleton } from "@/components/skeletons/ticket-skeleton"
import { StatsGridSkeleton } from "@/components/skeletons/stats-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function AgentDashboard() {
  // State for selected ticket to view details
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null)
  // Modal states
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [createUserModalOpen, setCreateUserModalOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deletingTicket, setDeletingTicket] = useState(false)

  // Filter states
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  // Data states
  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([])

  // Use the search hook
  const { tickets, loading, error, search, refresh } = useTicketSearch()

  const ticket = tickets.find((t) => t.id === selectedTicket)

  // Fetch list of agents
  const fetchAgents = async () => {
    try {
      const response = await fetch("/api/users/agents")
      if (response.ok) {
        const data = await response.json()
        setAgents(data.map((agent: any) => ({
          id: agent.id,
          name: agent.name || agent.email,
        })))
      } else {
        console.error("Error fetching agents:", response.statusText)
        setAgents([])
      }
    } catch (error) {
      console.error("Error fetching agents:", error)
      setAgents([])
    }
  }

  // Fetch on mount
  useEffect(() => {
    fetchAgents()
  }, [])



  // Calculate stats from tickets
  const stats = [
    {
      title: "Tickets Abiertos",
      value: tickets.filter(t => t.status === "OPEN").length.toString(),
      icon: AlertCircle,
      color: "text-foreground"
    },
    {
      title: "En Progreso",
      value: tickets.filter(t => t.status === "IN_PROGRESS").length.toString(),
      icon: Clock,
      color: "text-muted-foreground"
    },
    {
      title: "Resueltos",
      value: tickets.filter(t => t.status === "RESOLVED").length.toString(),
      icon: CheckCircle,
      color: "text-foreground"
    },
    {
      title: "Cerrados",
      value: tickets.filter(t => t.status === "CLOSED").length.toString(),
      icon: XCircle,
      color: "text-muted-foreground"
    },
  ]

  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    search({ status: value, priority: priorityFilter })
  }

  const handlePriorityChange = (value: string) => {
    setPriorityFilter(value)
    search({ status: statusFilter, priority: value })
  }

  const handleSearch = (query: string) => {
    search({ q: query, status: statusFilter, priority: priorityFilter })
  }

  const handleLogout = async () => {
    await logoutAction()
  }

  const handleTicketUpdated = () => {
    refresh()
  }

  // Handle ticket deletion with confirmation
  const handleDeleteTicket = async () => {
    if (!selectedTicket) return

    setDeletingTicket(true)
    try {
      const response = await fetch(`/api/tickets/${selectedTicket}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Error al eliminar el ticket")
      }

      // Close modal, reset selection and refresh list
      setDeleteConfirmOpen(false)
      setSelectedTicket(null)
      refresh()
    } catch (err) {
      console.error("Error deleting ticket:", err)
      alert("Error al eliminar el ticket. Por favor intenta de nuevo.")
    } finally {
      setDeletingTicket(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Ticket className="h-6 w-6" />
              <h1 className="text-2xl font-bold">Panel de Agente</h1>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Agente</Badge>
              <Button variant="default" size="sm" onClick={() => setCreateUserModalOpen(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Crear Usuario
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      <CreateUserModal
        open={createUserModalOpen}
        onOpenChange={setCreateUserModalOpen}
        onSuccess={() => {
          fetchAgents() // Refresh agents list after creating a user
          refresh() // Refresh tickets in case a new agent was created
        }}
      />

      <main className="container mx-auto px-4 py-8">
        {selectedTicket && ticket ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                ← Volver al dashboard
              </Button>
              <div className="flex gap-2">
                <Button variant="destructive" onClick={() => setDeleteConfirmOpen(true)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar
                </Button>
                <Button onClick={() => setEditModalOpen(true)}>Editar Ticket</Button>
              </div>
            </div>
            <TicketDetailView
              ticketId={ticket.id}
              title={ticket.title}
              description={ticket.description}
              status={ticket.status}
              priority={ticket.priority}
              createdAt={new Date(ticket.createdAt).toLocaleDateString()}
              createdBy={ticket.createdBy.name || ticket.createdBy.email}
              assignedTo={ticket.assignedTo?.name || undefined}
              isAgent={true}
              onCommentAdded={refresh}
            />

            <EditTicketModal
              open={editModalOpen}
              onOpenChange={setEditModalOpen}
              ticketId={ticket.id}
              currentStatus={ticket.status}
              currentPriority={ticket.priority}
              currentAssignedToId={ticket.assignedToId}
              agents={agents}
              onSuccess={handleTicketUpdated}
            />

            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción no se puede deshacer. El ticket y todos sus comentarios serán eliminados
                    permanentemente.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={deletingTicket}>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteTicket}
                    disabled={deletingTicket}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deletingTicket && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {deletingTicket ? "Eliminando..." : "Eliminar"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Dashboard de Soporte</h2>
              <p className="text-muted-foreground">Gestiona y responde a todos los tickets de los clientes</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {loading ? (
                <StatsGridSkeleton />
              ) : (
                stats.map((stat) => (
                  <Card key={stat.title}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{stat.value}</div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <TicketSearchInput onSearch={handleSearch} />

            <TicketFilters onStatusChange={handleStatusChange} onPriorityChange={handlePriorityChange} />

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {loading ? (
              <TicketListSkeleton />
            ) : tickets.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No se encontraron tickets</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {tickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    title={ticket.title}
                    description={ticket.description}
                    status={ticket.status === "OPEN" ? "open" : ticket.status === "IN_PROGRESS" ? "in_progress" : ticket.status === "RESOLVED" ? "resolved" : "closed"}
                    priority={ticket.priority === "LOW" ? "low" : ticket.priority === "MEDIUM" ? "medium" : "high"}
                    createdAt={new Date(ticket.createdAt).toLocaleDateString()}
                    assignedTo={ticket.assignedTo?.name || undefined}
                    onViewDetails={() => setSelectedTicket(ticket.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
