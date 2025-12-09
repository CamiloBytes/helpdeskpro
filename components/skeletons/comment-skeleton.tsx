import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

export function CommentSkeleton() {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-16 w-full" />
        </div>
    )
}

export function CommentsListSkeleton() {
    return (
        <div className="space-y-4">
            {Array.from({ length: 1 }).map((_, i) => (
                <div key={i}>
                    {i > 0 && <Separator className="my-4" />}
                    <CommentSkeleton />
                </div>
            ))}
        </div>
    )
}
