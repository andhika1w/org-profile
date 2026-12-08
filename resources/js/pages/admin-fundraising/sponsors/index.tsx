import { Head, Link, router, usePage } from '@inertiajs/react'
import {
    Building2,
    CheckCircle2,
    Inbox,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import AppLayout from '@/layouts/app-layout'
import {
    formatRupiah,
    SPONSOR_STATUS_MAP,
    SPONSOR_TIER_MAP,
} from '@/lib/fundraising'
import type { BreadcrumbItem } from '@/types'

interface Sponsor {
    id: number
    name: string
    company: string | null
    contact_person: string | null
    email: string | null
    phone: string | null
    tier: string
    amount: number
    status: string
    event_name: string | null
    signed_at: string | null
}

interface Summary {
    total_sponsors: number
    paid_amount: number
    confirmed_amount: number
    in_pipeline: number
}

interface Props {
    sponsors: Sponsor[]
    summary: Summary
    filters: { search: string; status: string }
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
    { title: 'Sponsorship & Mitra', href: '/admin-fundraising/sponsors' },
]

export default function Index({ sponsors, summary, filters }: Props) {
    const { flash } = usePage().props as {
        flash?: { success?: string | null }
    }

    const [search, setSearch] = useState(filters.search || '')
    const [status, setStatus] = useState(filters.status || 'all')
    const [sponsorToDelete, setSponsorToDelete] = useState<Sponsor | null>(null)
    const isFirstRender = useRef(true)

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }

        const timeout = setTimeout(() => {
            router.get(
                '/admin-fundraising/sponsors',
                {
                    ...(search ? { search } : {}),
                    ...(status !== 'all' ? { status } : {}),
                },
                { preserveState: true, preserveScroll: true, replace: true },
            )
        }, 300)

        return () => clearTimeout(timeout)
    }, [search, status])

    const executeDelete = () => {
        if (!sponsorToDelete) return
        router.delete(`/admin-fundraising/sponsors/${sponsorToDelete.id}`, {
            onSuccess: () => setSponsorToDelete(null),
        })
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sponsorship & Mitra" />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Sponsorship &amp; Mitra
                            </h1>
                            <Badge variant="secondary" className="tabular-nums">
                                {summary.total_sponsors} mitra
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Kelola daftar sponsor, progres proposal, paket tier, dan realisasi dana kemitraan.
                        </p>
                    </div>

                    <Button asChild className="w-full shrink-0 sm:w-auto">
                        <Link href="/admin-fundraising/sponsors/create">
                            <Plus />
                            Tambah Sponsor
                        </Link>
                    </Button>
                </div>

                {flash?.success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* Summary Strip */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Card className="gap-0 py-0">
                        <CardContent className="p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Dana Sponsor Lunas
                            </p>
                            <p className="mt-1 text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                                {formatRupiah(summary.paid_amount)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="gap-0 py-0">
                        <CardContent className="p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Total Komitmen (Confirmed + Paid)
                            </p>
                            <p className="mt-1 text-xl font-bold text-foreground tabular-nums">
                                {formatRupiah(summary.confirmed_amount)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="gap-0 py-0">
                        <CardContent className="p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Proposal Dalam Proses
                            </p>
                            <p className="mt-1 text-xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
                                {summary.in_pipeline} mitra
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Cari sponsor, perusahaan, atau event..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="w-full sm:w-48 dark:bg-input/30">
                            <SelectValue placeholder="Filter status proposal" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Status</SelectItem>
                            <SelectItem value="prospect">Prospek</SelectItem>
                            <SelectItem value="proposal_sent">Proposal Terkirim</SelectItem>
                            <SelectItem value="negotiation">Negosiasi</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="paid">Lunas (Paid)</SelectItem>
                            <SelectItem value="declined">Ditolak</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="py-3.5 pl-6">Sponsor / Mitra</TableHead>
                                <TableHead className="hidden py-3.5 md:table-cell">Program / Event</TableHead>
                                <TableHead className="py-3.5">Tier</TableHead>
                                <TableHead className="py-3.5">Status</TableHead>
                                <TableHead className="py-3.5 text-right">Nilai Kontribusi</TableHead>
                                <TableHead className="w-[76px] py-3.5 pr-6 text-center">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sponsors.length > 0 ? (
                                sponsors.map((sponsor) => {
                                    const tier = SPONSOR_TIER_MAP[sponsor.tier] ?? {
                                        label: sponsor.tier,
                                        className: '',
                                    }
                                    const st = SPONSOR_STATUS_MAP[sponsor.status] ?? {
                                        label: sponsor.status,
                                        className: '',
                                    }

                                    return (
                                        <TableRow key={sponsor.id}>
                                            <TableCell className="py-4 pl-6 whitespace-normal">
                                                <div className="space-y-0.5">
                                                    <p className="font-semibold text-foreground">
                                                        {sponsor.name}
                                                    </p>
                                                    {sponsor.company && (
                                                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Building2 className="size-3" />
                                                            {sponsor.company}
                                                        </p>
                                                    )}
                                                    {(sponsor.contact_person || sponsor.phone) && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {[sponsor.contact_person, sponsor.phone]
                                                                .filter(Boolean)
                                                                .join(' • ')}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden py-4 text-sm text-muted-foreground md:table-cell">
                                                {sponsor.event_name || 'Sponsorship Umum'}
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <Badge variant="outline" className={tier.className}>
                                                    {tier.label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <Badge variant="outline" className={st.className}>
                                                    {st.label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-4 text-right font-semibold text-foreground tabular-nums">
                                                {formatRupiah(sponsor.amount)}
                                            </TableCell>
                                            <TableCell className="py-4 pr-6 text-center">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 text-muted-foreground hover:text-foreground"
                                                        >
                                                            <MoreHorizontal className="size-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-44">
                                                        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                                                            Opsi Sponsor
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem asChild className="cursor-pointer">
                                                            <Link
                                                                href={`/admin-fundraising/sponsors/${sponsor.id}/edit`}
                                                            >
                                                                <Pencil />
                                                                Edit Sponsor
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => setSponsorToDelete(sponsor)}
                                                            variant="destructive"
                                                            className="cursor-pointer"
                                                        >
                                                            <Trash2 />
                                                            Hapus
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) : (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={6} className="h-60 text-center whitespace-normal">
                                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                                            <div className="mb-3 flex size-12 items-center justify-center rounded-full border bg-muted/50">
                                                <Inbox className="size-6" />
                                            </div>
                                            <p className="text-base font-medium text-foreground">
                                                Belum ada data sponsor
                                            </p>
                                            <p className="mt-1 text-sm">
                                                Tambahkan prospek atau mitra sponsor untuk melacak proposal dan dana masuk.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <AlertDialog
                open={Boolean(sponsorToDelete)}
                onOpenChange={(open) => {
                    if (!open) setSponsorToDelete(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Data Sponsor?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data sponsor{' '}
                            <span className="font-medium text-foreground">
                                {sponsorToDelete?.name}
                            </span>{' '}
                            akan dihapus permanen dari daftar kemitraan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={executeDelete}
                            className="bg-destructive text-white hover:bg-destructive/90"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    )
}
