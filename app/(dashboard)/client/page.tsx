"use client"

import { useState } from "react"
import { TicketCard } from "@/components/ticket-card"
import { CreateTicketForm } from "@/components/create-ticket-form"
import { TicketDetailView } from "@/components/ticket-detail-view"
import { TicketSearchInput } from "@/components/ticket-search-input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Ticket, Loader2, AlertCircle, LogOut } from "lucide-react"
import { useTicketSearch } from "@/hooks/use-ticket-search"
import { logoutAction } from "@/action/auth-action"
import { TicketListSkeleton } from "@/components/skeletons/ticket-skeleton"

export default function ClientDashboard() {
  // State for selected ticket view
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null)
  // State for create ticket modal
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  // Custom hook for searching and fetching tickets
  const { tickets, loading, error, search, refresh } = useTicketSearch()

  const ticket = tickets.find((t) => t.id === selectedTicket)

  // Handle search input changes
  const handleSearch = (query: string) => {
    search({ q: query })
  }

  // Handle user logout
  const handleLogout = async () => {
    await logoutAction()
  }

  // Refresh tickets after a new one is created
  const handleTicketCreated = () => {
    setIsCreateOpen(false)
    refresh()
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Ticket className="h-6 w-6" />
              <h1 className="text-2xl font-bold">Panel de Cliente</h1>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="tickets" className="space-y-6">
          <TabsList>
            <TabsTrigger value="tickets">Mis Tickets</TabsTrigger>
            <TabsTrigger value="create">Crear Ticket</TabsTrigger>
          </TabsList>

          <TabsContent value="tickets" className="space-y-6">
            {selectedTicket && ticket ? (
              <div className="space-y-4">
                <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                  ← Volver a la lista
                </Button>
                <TicketDetailView
                  ticketId={ticket.id}
                  title={ticket.title}
                  description={ticket.description}
                  status={ticket.status}
                  priority={ticket.priority}
                  createdAt={new Date(ticket.createdAt).toLocaleDateString()}
                  createdBy={ticket.createdBy.name || ticket.createdBy.email}
                  assignedTo={ticket.assignedTo?.name || undefined}
                  isAgent={false}
                  onCommentAdded={refresh}
                />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-3xl font-bold">Mis Tickets</h2>
                    <p className="text-muted-foreground">Gestiona y da seguimiento a tus solicitudes de soporte</p>
                  </div>
                </div>

                <TicketSearchInput onSearch={handleSearch} />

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
              </>
            )}
          </TabsContent>

          <TabsContent value="create">
            <div className="max-w-2xl">
              <CreateTicketForm onSuccess={handleTicketCreated} />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
