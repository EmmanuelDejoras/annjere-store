import { useState } from 'react'
import { Phone, Mail, Send, Instagram } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const CONTACT_INFO = [
  {
    icon: Mail,
    title: 'Email Us',
    value: 'threadobeofficial@gmail.com',
    href: 'mailto:threadobeofficial@gmail.com',
  },
  {
    icon: Phone,
    title: 'Call / Text Us',
    value: '0950 239 9138',
    href: 'tel:+639502399138',
  },
  {
    icon: Instagram,
    title: 'Follow Us',
    value: '@threadobe_official',
    href: 'https://www.instagram.com/threadobe_official?igsh=djZzeTU0M3Zwcjhm',
  },
]

const TEAM = [
  {
    name: 'Ivy D. Talaid',
    role: 'Chief Executive Officer',
    short: 'CEO',
    avatar: 'https://i.pravatar.cc/200?u=ivy-talaid',
  },
  {
    name: 'Annjerie B. Diamante',
    role: 'Manager',
    short: 'Manager',
    avatar: 'https://i.pravatar.cc/200?u=annjerie-diamante',
  },
  {
    name: 'Jona May A. Corteza',
    role: 'Supervisor',
    short: 'Supervisor',
    avatar: 'https://i.pravatar.cc/200?u=jonamay-corteza',
  },
]

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)

  const setField =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in all required fields.')
      return
    }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    setLoading(false)
    toast.success('Message sent!', { description: "We'll get back to you within 24 hours." })
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div>
      {/* ── Hero ── */}
      <section className="bg-[oklch(0.20_0.04_60)] py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
            Get In Touch
          </p>
          <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Contact Us</h1>
          <p className="text-base text-white/70">
            Have a question or feedback? We'd love to hear from you. Our team is always ready to help.
          </p>
        </div>
      </section>

      {/* ── Contact Info Strip ── */}
      <section className="border-b bg-card py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {CONTACT_INFO.map(({ icon: Icon, title, value, href }) => (
              <a
                key={title}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-4 rounded-xl border border-border/60 p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                  <Icon className="size-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {title}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium text-foreground group-hover:text-primary">
                    {value}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Form + Team ── */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-5">
            {/* Contact form */}
            <div className="lg:col-span-3">
              <h2 className="mb-1 text-xl font-bold tracking-tight">Send Us a Message</h2>
              <p className="mb-6 text-sm text-muted-foreground">
                Fill out the form below and we'll respond as soon as possible.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">
                      Full Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={setField('name')}
                      placeholder="Juan dela Cruz"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">
                      Email Address <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={setField('email')}
                      placeholder="juan@example.com"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={form.subject}
                    onChange={setField('subject')}
                    placeholder="How can we help you?"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">
                    Message <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    rows={5}
                    value={form.message}
                    onChange={setField('message')}
                    placeholder="Write your message here…"
                    className="resize-none"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="size-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Meet the Team */}
            <div className="lg:col-span-2">
              <h2 className="mb-1 text-xl font-bold tracking-tight">Meet the Team</h2>
              <p className="mb-6 text-sm text-muted-foreground">
                The people behind Threadobe — here to serve you.
              </p>
              <div className="flex flex-col gap-4">
                {TEAM.map((member) => (
                  <Card key={member.name} className="transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center gap-4 py-4">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="size-14 shrink-0 rounded-full object-cover ring-2 ring-primary/20"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{member.name}</p>
                        <p className="truncate text-sm text-muted-foreground">{member.role}</p>
                        <Badge variant="secondary" className="mt-1.5 text-xs">
                          {member.short}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Instagram CTA */}
              <a
                href="https://www.instagram.com/threadobe_official?igsh=djZzeTU0M3Zwcjhm"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center gap-3 rounded-xl border border-border/60 bg-gradient-to-r from-pink-50/60 to-purple-50/60 p-4 transition-colors hover:border-pink-300 hover:bg-pink-50/80 dark:from-pink-950/20 dark:to-purple-950/20 dark:hover:border-pink-800"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white">
                  <Instagram className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Follow on Instagram</p>
                  <p className="text-xs text-muted-foreground">@threadobe_official</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
