"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { updateTicket } from "@/lib/services/ticketService"

interface EditTicketModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ticketId: string
  currentStatus: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"
  currentPriority: "LOW" | "MEDIUM" | "HIGH"
  currentAssignedToId?: string | null
  agents: Array<{ id: string; name: string }>
  onSuccess?: () => void
}

export function EditTicketModal({
  open,
  onOpenChange,
  ticketId,
  currentStatus,
  currentPriority,
  currentAssignedToId,
  agents,
  onSuccess,
}: EditTicketModalProps) {
  // Local state for form fields
  const [status, setStatus] = useState<"OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED">(currentStatus)
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">(currentPriority)
  const [assignedToId, setAssignedToId] = useState<string>(currentAssignedToId || "unassigned")

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Sync state when modal opens or props change
  useEffect(() => {
    if (open) {
      setStatus(currentStatus)
      setPriority(currentPriority)
      setAssignedToId(currentAssignedToId || "unassigned")
      setError(null) // Clear any previous errors when modal opens
    }
  }, [open, currentStatus, currentPriority, currentAssignedToId])

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Prepare update data
      const updateData: any = {
        status,
        priority,
      }

      // Only include assignedToId if it's not "unassigned"
      if (assignedToId !== "unassigned") {
        updateData.assignedToId = assignedToId
      } else {
        // If unassigned selected, set it to null to clear assignment
        updateData.assignedToId = null
      }

      // Call service to update the ticket
      await updateTicket(ticketId, updateData)

      onOpenChange(false) // Close modal on success
      if (onSuccess) {
        onSuccess() // Trigger success callback
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar el ticket")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Ticket</DialogTitle>
          <DialogDescription>Actualiza el estado, prioridad o agente asignado del ticket</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="status">Estado</Label>
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as typeof status)}
              disabled={loading}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OPEN">Abierto</SelectItem>
                <SelectItem value="IN_PROGRESS">En Progreso</SelectItem>
                <SelectItem value="RESOLVED">Resuelto</SelectItem>
                <SelectItem value="CLOSED">Cerrado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Prioridad</Label>
            <Select
              value={priority}
              onValueChange={(value) => setPriority(value as typeof priority)}
              disabled={loading}
            >
              <SelectTrigger id="priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">Baja</SelectItem>
                <SelectItem value="MEDIUM">Media</SelectItem>
                <SelectItem value="HIGH">Alta</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="agent">Agente Asignado</Label>
            <Select
              value={assignedToId || "unassigned"}
              onValueChange={(value) => setAssignedToId(value)}
              disabled={loading}
            >
              <SelectTrigger id="agent">
                <SelectValue placeholder="Sin asignar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Sin asignar</SelectItem>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
