"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, User } from "lucide-react"

interface TicketCardProps {
  title: string
  description: string
  status: "open" | "in_progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high"
  createdAt: string
  assignedTo?: string
  onViewDetails: () => void
}

const statusVariants = {
  open: "bg-muted text-muted-foreground",
  in_progress: "bg-secondary text-secondary-foreground",
  resolved: "bg-primary text-primary-foreground",
  closed: "bg-accent text-accent-foreground",
}

const priorityVariants = {
  low: "border-muted-foreground text-muted-foreground",
  medium: "border-foreground text-foreground",
  high: "border-primary text-primary",
}

export function TicketCard({
  title,
  description,
  status,
  priority,
  createdAt,
  assignedTo,
  onViewDetails,
}: TicketCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{title}</CardTitle>
          <div className="flex gap-2 flex-shrink-0">
            <Badge className={statusVariants[status]} variant="secondary">
              {status.replace("_", " ")}
            </Badge>
            <Badge variant="outline" className={priorityVariants[priority]}>
              {priority}
            </Badge>
          </div>
        </div>
        <CardDescription className="line-clamp-2">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{createdAt}</span>
          </div>
          {assignedTo && (
            <div className="flex items-center gap-1">
              <User className="h-4 w-4" />
              <span>{assignedTo}</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onViewDetails} variant="outline" className="w-full bg-transparent">
          Ver Detalles
        </Button>
      </CardFooter>
    </Card>
  )
}
