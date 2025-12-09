"use client"
import { useForm } from "react-hook-form"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form"
import { Input } from "./ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema } from "@/lib/zod"
import z from "zod"
import { loginAction } from "@/action/auth-action"
import { useEffect, useState, useTransition } from "react"
import axios from "axios"

import { useSearchParams, useRouter } from "next/navigation"


export const LoginForm = () => {


  const [error, setError] = useState<string | undefined>(undefined);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified");

  useEffect(() => {
    if (verified === "true") {
      // You might want to add a success state or toast here
      // For now, let's just clear any errors
      setError(undefined);
    }
  }, [verified]);
  // Initialize the form with react-hook-form and zod resolver

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  })

  // Handle form submission
  async function onSubmit(data: z.infer<typeof loginSchema>) {
    setError(undefined); // Reset previous error
    // Perform login action
    startTransition(async () => {
      const response = await loginAction(data)
      console.log(response);
      if (response.error) {
        setError(response.error)
      } else {
        // Get the session to check the user's role


        const { data: session } = await axios.get("/api/auth/session");

        if (session?.user?.role === 'AGENT') {
          router.push("/agent");
        } else {
          router.push("/client");
        }
      }
    });


  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
        </CardDescription>

        <Button variant="link" className="p-0 w-fit">
          Sign Up
        </Button>
      </CardHeader>

      {/* FORMULARIO SHADCN */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <div className="flex flex-col gap-6">

              {/* EMAIL */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="grid gap-2">
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="m@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* PASSWORD */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="grid gap-2">
                    <div className="flex items-center">
                      <FormLabel>Password</FormLabel>
                      <a
                        href="#"
                        className="ml-auto text-sm underline-offset-4 hover:underline"
                      >
                        Forgot your password?
                      </a>
                    </div>
                    <FormControl>
                      <Input type="password" {...field} placeholder="*********" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            </div>
          </CardContent>

          <CardFooter className="flex-col gap-2">
            {error && <FormMessage>{error}</FormMessage>}
            <Button type="submit" className="w-full mt-2.5" disabled={isPending}>
              Login
            </Button>

            <Button
              variant="outline"
              className="w-full"
              type="button"
              onClick={() => router.push("/register")}
            >
              ¿No tienes cuenta? Regístrate
            </Button>
          </CardFooter>

        </form>
      </Form>
    </Card>
  )
}
