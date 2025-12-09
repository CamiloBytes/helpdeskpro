import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Users, Clock, CheckCircle2, BarChart3, Shield, Zap, ChevronRight } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6" />
            <span className="text-xl font-bold">HelpDesk</span>
          </div>
          <nav className="hidden gap-6 md:flex">
            <Link
              href="#features"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              How it Works
            </Link>
            <Link
              href="#pricing"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-24 md:py-32">
          <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
            <Badge className="mb-4" variant="secondary">
              New: Real-time ticket updates
            </Badge>
            <h1 className="mb-6 text-balance text-5xl font-bold tracking-tight md:text-7xl">
              Support that scales with your team
            </h1>
            <p className="mb-8 max-w-2xl text-pretty text-lg text-muted-foreground md:text-xl">
              Streamline customer support with intelligent ticket management. Connect clients with agents seamlessly and
              resolve issues faster than ever.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Start Free Trial
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/demo">Watch Demo</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">No credit card required. 14-day free trial.</p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-y bg-muted/50 py-16">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 md:grid-cols-4">
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold">50%</div>
                <div className="text-sm text-muted-foreground">Faster Response Time</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold">95%</div>
                <div className="text-sm text-muted-foreground">Customer Satisfaction</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold">10k+</div>
                <div className="text-sm text-muted-foreground">Tickets Resolved Daily</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold">24/7</div>
                <div className="text-sm text-muted-foreground">Support Availability</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="container mx-auto px-4 py-24">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-balance text-3xl font-bold md:text-5xl">Everything you need to manage support</h2>
            <p className="text-pretty text-lg text-muted-foreground">
              Powerful features designed for both clients and support agents
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex rounded-lg bg-primary p-3">
                  <MessageSquare className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Ticket Management</h3>
                <p className="text-muted-foreground">
                  Create, track, and manage support tickets with ease. Full history and status updates in real-time.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex rounded-lg bg-primary p-3">
                  <Users className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Agent Dashboard</h3>
                <p className="text-muted-foreground">
                  Dedicated workspace for agents to manage, filter, and respond to tickets efficiently.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex rounded-lg bg-primary p-3">
                  <Clock className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Priority System</h3>
                <p className="text-muted-foreground">
                  Automatically prioritize urgent issues. High, medium, and low priority classification.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex rounded-lg bg-primary p-3">
                  <CheckCircle2 className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Status Tracking</h3>
                <p className="text-muted-foreground">
                  Track tickets from open to closed. Keep everyone informed with status updates.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex rounded-lg bg-primary p-3">
                  <BarChart3 className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Analytics & Reports</h3>
                <p className="text-muted-foreground">
                  Gain insights into support performance with detailed analytics and reporting.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex rounded-lg bg-primary p-3">
                  <Shield className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Secure & Private</h3>
                <p className="text-muted-foreground">
                  Enterprise-grade security. Your data is encrypted and protected at all times.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="border-y bg-muted/50 py-24">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <h2 className="mb-4 text-balance text-3xl font-bold md:text-5xl">Simple workflow for everyone</h2>
              <p className="text-pretty text-lg text-muted-foreground">Three steps to better customer support</p>
            </div>
            <div className="grid gap-12 md:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  1
                </div>
                <h3 className="mb-2 text-xl font-semibold">Create Ticket</h3>
                <p className="text-muted-foreground">
                  Clients submit their issues through an intuitive form with all necessary details and priority levels.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  2
                </div>
                <h3 className="mb-2 text-xl font-semibold">Agent Response</h3>
                <p className="text-muted-foreground">
                  Support agents review, prioritize, and respond to tickets through a centralized dashboard.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  3
                </div>
                <h3 className="mb-2 text-xl font-semibold">Resolution</h3>
                <p className="text-muted-foreground">
                  Track progress with real-time updates until issues are fully resolved and closed.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-24">
          <Card className="border-2">
            <CardContent className="flex flex-col items-center gap-6 p-12 text-center">
              <Zap className="h-12 w-12" />
              <h2 className="text-balance text-3xl font-bold md:text-4xl">
                Ready to transform your support experience?
              </h2>
              <p className="max-w-2xl text-pretty text-lg text-muted-foreground">
                Join thousands of teams already using HelpDesk to deliver exceptional customer support. Start your free
                trial today.
              </p>
              <Button size="lg" asChild>
                <Link href="/signup">
                  Get Started Free
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                <span className="font-bold">HelpDesk</span>
              </div>
              <p className="text-sm text-muted-foreground">Professional ticket management for modern support teams.</p>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Security
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Careers
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
            © 2025 HelpDesk. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
