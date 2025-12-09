"use client"
import { Suspense } from "react"
import { LoginForm } from "@/components/loginForm"

export default function LoginView() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <Suspense fallback={<div>Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
