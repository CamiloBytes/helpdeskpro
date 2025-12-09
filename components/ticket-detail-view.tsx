"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Clock, User, MessageSquare, Loader2, AlertCircle } from "lucide-react"
import { getCommentsByTicket, createComment, type Comment } from "@/lib/services/commentService"
import { CommentsListSkeleton } from "@/components/skeletons/comment-skeleton"

interface TicketDetailViewProps {
  ticketId: string
  title: string
  description: string
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"
  priority: "LOW" | "MEDIUM" | "HIGH"
  createdAt: string
  createdBy: string
  assignedTo?: string
  isAgent?: boolean
  onCommentAdded?: () => void
}

const statusVariants = {
  OPEN: "bg-muted text-muted-foreground",
  IN_PROGRESS: "bg-secondary text-secondary-foreground",
  RESOLVED: "bg-primary text-primary-foreground",
  CLOSED: "bg-accent text-accent-foreground",
}

const statusLabels = {
  OPEN: "Abierto",
  IN_PROGRESS: "En Progreso",
  RESOLVED: "Resuelto",
  CLOSED: "Cerrado",
}

const priorityVariants = {
  LOW: "border-muted-foreground text-muted-foreground",
  MEDIUM: "border-foreground text-foreground",
  HIGH: "border-primary text-primary",
}

const priorityLabels = {
  LOW: "Baja",
  MEDIUM: "Media",
  HIGH: "Alta",
}

export function TicketDetailView({
  ticketId,
  title,
  description,
  status,
  priority,
  createdAt,
  createdBy,
  assignedTo,
  isAgent = false,
  onCommentAdded,
}: TicketDetailViewProps) {
  // State for comments list
  const [comments, setComments] = useState<Comment[]>([])
  // State for new comment input
  const [commentMessage, setCommentMessage] = useState("")
  // Loading states
  const [loading, setLoading] = useState(false)
  const [loadingComments, setLoadingComments] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch comments on mount and when ticketId changes
  useEffect(() => {
    fetchComments()
  }, [ticketId])

  // Fetch comments from API
  const fetchComments = async () => {
    setLoadingComments(true)
    setError(null)
    try {
      // Artificial delay for skeleton visualization
      await new Promise(resolve => setTimeout(resolve, 3000));

      const data = await getCommentsByTicket(ticketId)
      setComments(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar comentarios")
    } finally {
      setLoadingComments(false)
    }
  }

  // Handle new comment submission
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentMessage.trim()) return

    setLoading(true)
    setError(null)

    try {
      const newComment = await createComment({
        ticketId,
        message: commentMessage,
      })

      // Update local state with new comment
      setComments([...comments, newComment])
      setCommentMessage("")

      if (onCommentAdded) {
        onCommentAdded()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al agregar comentario")
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <CardTitle className="text-2xl">{title}</CardTitle>
              <CardDescription className="text-base">{description}</CardDescription>
            </div>
            <div className="flex gap-2 shrink-0">
              <Badge className={statusVariants[status]} variant="secondary">
                {statusLabels[status]}
              </Badge>
              <Badge variant="outline" className={priorityVariants[priority]}>
                {priorityLabels[priority]}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground">Creado</p>
                <p className="font-medium">{createdAt}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground">Cliente</p>
                <p className="font-medium">{createdBy}</p>
              </div>
            </div>
            {assignedTo && (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Asignado a</p>
                  <p className="font-medium">{assignedTo}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            <CardTitle>Comentarios ({comments.length})</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <ScrollArea className="h-[400px] pr-4">
            {loadingComments ? (
              <CommentsListSkeleton />
            ) : comments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No hay comentarios aún</div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment, index) => (
                  <div key={comment.id}>
                    {index > 0 && <Separator className="my-4" />}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm">
                            {comment.author.name || comment.author.email}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {comment.author.role === "AGENT" ? "Agente" : "Cliente"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</p>
                      </div>
                      <p className="text-sm">{comment.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <Separator />

          <form onSubmit={handleAddComment} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="comment">{isAgent ? "Responder al cliente" : "Agregar comentario"}</Label>
              <Textarea
                id="comment"
                placeholder="Escribe tu mensaje..."
                className="min-h-24"
                value={commentMessage}
                onChange={(e) => setCommentMessage(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Enviando..." : isAgent ? "Enviar Respuesta" : "Agregar Comentario"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

