import { Head, Link } from '@inertiajs/react'
import {
    ArrowRight,
    BarChart3,
    Download,
    HandCoins,
    Handshake,
    Inbox,
    Plus,
    TrendingUp,
    Wallet,
} from 'lucide-react'
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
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
    calcProgress,
    DONATION_STATUS_MAP,
    formatRupiah,
    formatShortRupiah,
    PAYMENT_METHOD_LABELS,
} from '@/lib/fundraising'
import type { BreadcrumbItem } from '@/types'

interface Stats {
    total_income: number
    total_donations: number
    total_sponsors_paid: number
    total_sponsors_committed: number
    active_campaigns: number
    total_donors: number
    active_sponsors: number
    pending_donations: number
}

interface MonthlyTrendItem {
    month: string
    donations: number
    sponsors: number
    total: number
}

interface ActiveCampaign {
    id: number
    title: string
    target_amount: number
    collected_amount: number
    verified_donations_count: number
    end_date: string | null
    status: string
}

interface RecentDonation {
    id: number
    fundraising_campaign_id: number
    donor_name: string
    amount: number
    payment_method: string
    status: string
    donated_at: string
    campaign?: { id: number; title: string } | null
}

interface Props {
    stats: Stats
    monthlyTrend: MonthlyTrendItem[]
    activeCampaigns: ActiveCampaign[]
    recentDonations: RecentDonation[]
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
]

export default function Dashboard({
    stats,
    monthlyTrend,
    activeCampaigns,
    recentDonations,
}: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Fundraising Dashboard" />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Dashboard Fundraising
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Pantau realisasi kampanye donasi, kontribusi sponsor, dan arus pemasukan dana HMTI.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Button asChild variant="outline" size="sm">
                            <a href="/admin-fundraising/reports/export">
                                <Download />
                                Export CSV
                            </a>
                        </Button>
                        <Button asChild size="sm">
                            <Link href="/admin-fundraising/campaigns/create">
                                <Plus />
                                Buat Kampanye
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Total Pemasukan
                                </p>
                                <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                                    {formatRupiah(stats.total_income)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Donasi terverifikasi + Sponsor lunas
                                </p>
                            </div>
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <Wallet className="size-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Donasi Terverifikasi
                                </p>
                                <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                                    {formatRupiah(stats.total_donations)}
                                </p>
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    {stats.total_donors} transaksi
                                    {stats.pending_donations > 0
                                        ? ` • ${stats.pending_donations} pending`
                                        : ''}
                                </p>
                            </div>
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                <HandCoins className="size-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Sponsorship Lunas
                                </p>
                                <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                                    {formatRupiah(stats.total_sponsors_paid)}
                                </p>
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    Komitmen: {formatRupiah(stats.total_sponsors_committed)}
                                </p>
                            </div>
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <Handshake className="size-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Kampanye &amp; Mitra Aktif
                                </p>
                                <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                                    {stats.active_campaigns} / {stats.active_sponsors}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Kampanye berjalan / Mitra deal
                                </p>
                            </div>
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                <TrendingUp className="size-5" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Chart + Active Campaigns */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="gap-0 overflow-hidden py-0 lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b bg-muted/40 px-6 py-4">
                            <div className="space-y-0.5">
                                <CardTitle className="text-base">
                                    Tren Pemasukan 6 Bulan Terakhir
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Perbandingan pemasukan donasi terverifikasi dan sponsorship lunas.
                                </CardDescription>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/admin-fundraising/reports">
                                    <BarChart3 />
                                    Laporan Lengkap
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="h-[320px] p-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyTrend}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="var(--border)"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        stroke="var(--muted-foreground)"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="var(--muted-foreground)"
                                        fontSize={11}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => formatShortRupiah(Number(value))}
                                    />
                                    <Tooltip
                                        formatter={(value) => formatRupiah(Number(value))}
                                        contentStyle={{
                                            backgroundColor: 'var(--popover)',
                                            borderColor: 'var(--border)',
                                            borderRadius: '10px',
                                            color: 'var(--popover-foreground)',
                                        }}
                                    />
                                    <Legend />
                                    <Bar
                                        dataKey="donations"
                                        name="Donasi"
                                        fill="#10b981"
                                        radius={[6, 6, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="sponsors"
                                        name="Sponsorship"
                                        fill="#f59e0b"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Active Campaigns Progress */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b bg-muted/40 px-6 py-4">
                            <div className="space-y-0.5">
                                <CardTitle className="text-base">Kampanye Aktif</CardTitle>
                                <CardDescription className="text-xs">
                                    Progres target galang dana.
                                </CardDescription>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/admin-fundraising/campaigns">
                                    Semua
                                    <ArrowRight />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="divide-y p-0">
                            {activeCampaigns.length > 0 ? (
                                activeCampaigns.map((campaign) => {
                                    const pct = calcProgress(
                                        campaign.collected_amount,
                                        campaign.target_amount,
                                    )
                                    return (
                                        <Link
                                            key={campaign.id}
                                            href={`/admin-fundraising/campaigns/${campaign.id}/donations`}
                                            className="block space-y-2 px-6 py-4 transition-colors hover:bg-muted/40"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="line-clamp-1 text-sm font-medium text-foreground">
                                                    {campaign.title}
                                                </p>
                                                <span className="shrink-0 text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                                                    {pct}%
                                                </span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                                <div
                                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                                                <span>{formatRupiah(campaign.collected_amount)}</span>
                                                <span>Target {formatRupiah(campaign.target_amount)}</span>
                                            </div>
                                        </Link>
                                    )
                                })
                            ) : (
                                <div className="flex flex-col items-center justify-center px-6 py-12 text-center text-muted-foreground">
                                    <Inbox className="mb-2 size-7 opacity-40" />
                                    <p className="text-sm font-medium text-foreground">
                                        Belum ada kampanye aktif
                                    </p>
                                    <Button asChild size="sm" variant="outline" className="mt-3">
                                        <Link href="/admin-fundraising/campaigns/create">
                                            <Plus />
                                            Buat Kampanye
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Donations */}
                <Card className="gap-0 overflow-hidden py-0">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 border-b bg-muted/40 px-6 py-4">
                        <div className="space-y-0.5">
                            <CardTitle className="text-base">Donasi Terbaru</CardTitle>
                            <CardDescription className="text-xs">
                                Catatan transaksi donasi terakhir dari semua kampanye.
                            </CardDescription>
                        </div>
                        <Button asChild variant="outline" size="sm">
                            <Link href="/admin-fundraising/campaigns">
                                Kelola Kampanye
                                <ArrowRight />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-muted/30">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="pl-6">Donatur</TableHead>
                                    <TableHead>Kampanye</TableHead>
                                    <TableHead>Metode</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="pr-6 text-right">Nominal</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentDonations.length > 0 ? (
                                    recentDonations.map((donation) => {
                                        const st = DONATION_STATUS_MAP[donation.status] ?? {
                                            label: donation.status,
                                            className: '',
                                        }
                                        return (
                                            <TableRow key={donation.id}>
                                                <TableCell className="pl-6 font-medium text-foreground">
                                                    {donation.donor_name}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {donation.campaign?.title ?? '-'}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {PAYMENT_METHOD_LABELS[donation.payment_method] ??
                                                        donation.payment_method}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground tabular-nums">
                                                    {donation.donated_at}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={st.className}>
                                                        {st.label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="pr-6 text-right font-semibold text-foreground tabular-nums">
                                                    {formatRupiah(donation.amount)}
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell
                                            colSpan={6}
                                            className="h-36 text-center text-muted-foreground"
                                        >
                                            Belum ada catatan donasi.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
