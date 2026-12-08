import { Head, Link, router, usePage } from '@inertiajs/react'
import {
    CheckCircle2,
    HandCoins,
    Inbox,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Trash2,
    Users,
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
import { calcProgress, CAMPAIGN_STATUS_MAP, formatRupiah } from '@/lib/fundraising'
import type { BreadcrumbItem } from '@/types'

interface Campaign {
    id: number
    title: string
    slug: string
    description: string | null
    target_amount: number
    collected_amount: number
    verified_donations_count: number
    start_date: string | null
    end_date: string | null
    status: 'active' | 'completed' | 'closed'
}

interface Props {
    campaigns: Campaign[]
    filters: { search: string; status: string }
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
    { title: 'Kampanye Donasi', href: '/admin-fundraising/campaigns' },
]

export default function Index({ campaigns, filters }: Props) {
    const { flash } = usePage().props as {
        flash?: { success?: string | null; error?: string | null }
    }

    const [search, setSearch] = useState(filters.search || '')
    const [status, setStatus] = useState(filters.status || 'all')
    const [campaignToDelete, setCampaignToDelete] = useState<Campaign | null>(null)
    const isFirstRender = useRef(true)

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }

        const timeout = setTimeout(() => {
            router.get(
                '/admin-fundraising/campaigns',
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
        if (!campaignToDelete) return
        router.delete(`/admin-fundraising/campaigns/${campaignToDelete.id}`, {
            onSuccess: () => setCampaignToDelete(null),
        })
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kampanye Donasi" />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Kampanye Donasi
                            </h1>
                            <Badge variant="secondary" className="tabular-nums">
                                {campaigns.length} kampanye
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Kelola program galang dana, pantau capaian target, dan catat donatur.
                        </p>
                    </div>

                    <Button asChild className="w-full shrink-0 sm:w-auto">
                        <Link href="/admin-fundraising/campaigns/create">
                            <Plus />
                            Buat Kampanye
                        </Link>
                    </Button>
                </div>

                {flash?.success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* Filters */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Cari judul kampanye..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="w-full sm:w-44 dark:bg-input/30">
                            <SelectValue placeholder="Filter status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Status</SelectItem>
                            <SelectItem value="active">Aktif</SelectItem>
                            <SelectItem value="completed">Tercapai</SelectItem>
                            <SelectItem value="closed">Ditutup</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="py-3.5 pl-6">Kampanye</TableHead>
                                <TableHead className="w-64 py-3.5">Progres Dana</TableHead>
                                <TableHead className="hidden py-3.5 md:table-cell">Donatur</TableHead>
                                <TableHead className="hidden py-3.5 lg:table-cell">Periode</TableHead>
                                <TableHead className="py-3.5">Status</TableHead>
                                <TableHead className="w-[76px] py-3.5 pr-6 text-center">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.length > 0 ? (
                                campaigns.map((campaign) => {
                                    const pct = calcProgress(
                                        campaign.collected_amount,
                                        campaign.target_amount,
                                    )
                                    const st = CAMPAIGN_STATUS_MAP[campaign.status] ?? {
                                        label: campaign.status,
                                        className: '',
                                    }

                                    return (
                                        <TableRow key={campaign.id}>
                                            <TableCell className="py-4 pl-6 whitespace-normal">
                                                <div className="max-w-md space-y-1">
                                                    <Link
                                                        href={`/admin-fundraising/campaigns/${campaign.id}/donations`}
                                                        className="font-semibold text-foreground hover:underline"
                                                    >
                                                        {campaign.title}
                                                    </Link>
                                                    {campaign.description && (
                                                        <p className="line-clamp-2 text-xs text-muted-foreground">
                                                            {campaign.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell className="py-4">
                                                <div className="w-56 space-y-1.5">
                                                    <div className="flex items-center justify-between text-xs tabular-nums">
                                                        <span className="font-semibold text-foreground">
                                                            {formatRupiah(campaign.collected_amount)}
                                                        </span>
                                                        <span className="text-muted-foreground">
                                                            {pct}%
                                                        </span>
                                                    </div>
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-emerald-500"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground tabular-nums">
                                                        Target: {formatRupiah(campaign.target_amount)}
                                                    </p>
                                                </div>
                                            </TableCell>

                                            <TableCell className="hidden py-4 md:table-cell">
                                                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                                                    <Users className="size-3.5" />
                                                    {campaign.verified_donations_count}
                                                </span>
                                            </TableCell>

                                            <TableCell className="hidden py-4 text-xs text-muted-foreground tabular-nums lg:table-cell">
                                                {campaign.start_date || campaign.end_date
                                                    ? `${campaign.start_date ?? '—'} s/d ${campaign.end_date ?? '—'}`
                                                    : 'Fleksibel'}
                                            </TableCell>

                                            <TableCell className="py-4">
                                                <Badge variant="outline" className={st.className}>
                                                    {st.label}
                                                </Badge>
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
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                                                            Opsi Kampanye
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem asChild className="cursor-pointer">
                                                            <Link
                                                                href={`/admin-fundraising/campaigns/${campaign.id}/donations`}
                                                            >
                                                                <HandCoins />
                                                                Kelola Donatur
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild className="cursor-pointer">
                                                            <Link
                                                                href={`/admin-fundraising/campaigns/${campaign.id}/edit`}
                                                            >
                                                                <Pencil />
                                                                Edit Kampanye
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => setCampaignToDelete(campaign)}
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
                                                Belum ada kampanye donasi
                                            </p>
                                            <p className="mt-1 text-sm">
                                                Buat kampanye pertama untuk mulai mencatat donasi masuk.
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
                open={Boolean(campaignToDelete)}
                onOpenChange={(open) => {
                    if (!open) setCampaignToDelete(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Kampanye Donasi?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Kampanye{' '}
                            <span className="font-medium text-foreground">
                                {campaignToDelete?.title}
                            </span>{' '}
                            beserta seluruh catatan donasi di dalamnya akan dihapus permanen.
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
