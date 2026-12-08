import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft, Handshake, Loader2, Save } from 'lucide-react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import AppLayout from '@/layouts/app-layout'
import type { BreadcrumbItem } from '@/types'

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
    { title: 'Sponsorship & Mitra', href: '/admin-fundraising/sponsors' },
    { title: 'Tambah Sponsor', href: '/admin-fundraising/sponsors/create' },
]

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        company: '',
        contact_person: '',
        email: '',
        phone: '',
        tier: 'silver',
        amount: '0',
        status: 'prospect',
        event_name: '',
        signed_at: '',
        notes: '',
    })

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        post('/admin-fundraising/sponsors')
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Sponsor & Mitra" />

            <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Tambah Sponsor / Mitra
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Catat prospek sponsor, status proposal, tier paket, dan nilai kontribusi.
                            </p>
                        </div>
                        <Button asChild variant="outline" size="sm" className="w-fit shrink-0">
                            <Link href="/admin-fundraising/sponsors">
                                <ArrowLeft />
                                Kembali
                            </Link>
                        </Button>
                    </div>

                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex size-9 items-center justify-center rounded-lg border bg-background">
                                    <Handshake className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <CardTitle className="text-base">Detail Sponsor &amp; Proposal</CardTitle>
                                    <CardDescription className="text-xs">
                                        Lengkapi informasi mitra dan progres kesepakatan sponsorship.
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6 p-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="name">
                                        Nama Brand / Sponsor <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        placeholder="Contoh: Bank Daerah / Dicoding"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        aria-invalid={Boolean(errors.name)}
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-destructive">{errors.name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="company">Nama Perusahaan / Instansi</Label>
                                    <Input
                                        id="company"
                                        placeholder="PT ..."
                                        value={data.company}
                                        onChange={(e) => setData('company', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="contact_person">Contact Person (PIC)</Label>
                                    <Input
                                        id="contact_person"
                                        placeholder="Nama PIC"
                                        value={data.contact_person}
                                        onChange={(e) => setData('contact_person', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="pic@company.com"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        aria-invalid={Boolean(errors.email)}
                                    />
                                    {errors.email && (
                                        <p className="text-xs text-destructive">{errors.email}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">No. HP / WhatsApp</Label>
                                    <Input
                                        id="phone"
                                        placeholder="08..."
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                    />
                                </div>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="tier">Paket Tier</Label>
                                    <Select
                                        value={data.tier}
                                        onValueChange={(val) => setData('tier', val)}
                                    >
                                        <SelectTrigger id="tier" className="dark:bg-input/30">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="platinum">Platinum</SelectItem>
                                            <SelectItem value="gold">Gold</SelectItem>
                                            <SelectItem value="silver">Silver</SelectItem>
                                            <SelectItem value="bronze">Bronze</SelectItem>
                                            <SelectItem value="media_partner">Media Partner</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status Proposal</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(val) => setData('status', val)}
                                    >
                                        <SelectTrigger id="status" className="dark:bg-input/30">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="prospect">Prospek</SelectItem>
                                            <SelectItem value="proposal_sent">Proposal Terkirim</SelectItem>
                                            <SelectItem value="negotiation">Negosiasi</SelectItem>
                                            <SelectItem value="confirmed">Confirmed</SelectItem>
                                            <SelectItem value="paid">Lunas (Paid)</SelectItem>
                                            <SelectItem value="declined">Ditolak</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="amount">
                                        Nilai Kontribusi (Rp) <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        min={0}
                                        step={50000}
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        aria-invalid={Boolean(errors.amount)}
                                    />
                                    {errors.amount && (
                                        <p className="text-xs text-destructive">{errors.amount}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="event_name">Program / Event</Label>
                                    <Input
                                        id="event_name"
                                        placeholder="Contoh: Tech Fest 2026"
                                        value={data.event_name}
                                        onChange={(e) => setData('event_name', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="signed_at">Tanggal Deal / Bayar</Label>
                                    <Input
                                        id="signed_at"
                                        type="date"
                                        value={data.signed_at}
                                        onChange={(e) => setData('signed_at', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">Catatan &amp; Benefit Sponsor</Label>
                                <Textarea
                                    id="notes"
                                    rows={3}
                                    placeholder="Catat benefit yang disepakati (logo spanduk, booth, ad-libs, dll.)..."
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                />
                            </div>
                        </CardContent>

                        <CardFooter className="flex flex-col-reverse gap-3 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:justify-end">
                            <Button asChild variant="outline" className="w-full sm:w-auto">
                                <Link href="/admin-fundraising/sponsors">Batal</Link>
                            </Button>
                            <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                                {processing ? (
                                    <>
                                        <Loader2 className="animate-spin" />
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <Save />
                                        Simpan Sponsor
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </AppLayout>
    )
}
