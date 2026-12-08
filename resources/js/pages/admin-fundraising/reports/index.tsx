import { Head, router } from '@inertiajs/react'
import { Download, HandCoins, Handshake, Wallet } from 'lucide-react'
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
    calcProgress,
    CAMPAIGN_STATUS_MAP,
    formatRupiah,
    formatShortRupiah,
    SPONSOR_TIER_MAP,
} from '@/lib/fundraising'
import type { BreadcrumbItem } from '@/types'

interface MonthlyItem {
    month: string
    donations: number
    sponsors: number
    total: number
}

interface CampaignSummary {
    id: number
    title: string
    status: string
    target_amount: number
    collected_amount: number
    donations_count: number
}

interface PaidSponsor {
    id: number
    name: string
    company: string | null
    tier: string
    event_name: string | null
    amount: number
    date: string
}

interface Props {
    year: number
    availableYears: number[]
    summary: {
        total_income: number
        total_donations: number
        donations_count: number
        total_sponsors: number
        sponsors_count: number
    }
    monthlyBreakdown: MonthlyItem[]
    campaignSummary: CampaignSummary[]
    paidSponsors: PaidSponsor[]
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
    { title: 'Laporan Pemasukan', href: '/admin-fundraising/reports' },
]

export default function Index({
    year,
    availableYears,
    summary,
    monthlyBreakdown,
    campaignSummary,
    paidSponsors,
}: Props) {
    const handleYearChange = (selectedYear: string) => {
        router.get(
            '/admin-fundraising/reports',
            { year: selectedYear },
            { preserveScroll: true },
        )
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Laporan Pemasukan ${year}`} />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Laporan &amp; Rekap Pemasukan
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Rekapitulasi pemasukan donasi terverifikasi dan sponsorship lunas tahun {year}.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Select value={String(year)} onValueChange={handleYearChange}>
                            <SelectTrigger className="w-32 dark:bg-input/30">
                                <SelectValue placeholder="Tahun" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableYears.map((y) => (
                                    <SelectItem key={y} value={String(y)}>
                                        Tahun {y}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button asChild>
                            <a href={`/admin-fundraising/reports/export?year=${year}`}>
                                <Download />
                                Export CSV
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Summary KPIs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Total Pemasukan ({year})
                                </p>
                                <p className="text-2xl font-bold text-foreground tabular-nums">
                                    {formatRupiah(summary.total_income)}
                                </p>
                            </div>
                            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <Wallet className="size-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Dari Donasi ({summary.donations_count}x)
                                </p>
                                <p className="text-2xl font-bold text-foreground tabular-nums">
                                    {formatRupiah(summary.total_donations)}
                                </p>
                            </div>
                            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                <HandCoins className="size-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0">
                        <CardContent className="flex items-start justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Dari Sponsorship ({summary.sponsors_count} mitra)
                                </p>
                                <p className="text-2xl font-bold text-foreground tabular-nums">
                                    {formatRupiah(summary.total_sponsors)}
                                </p>
                            </div>
                            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <Handshake className="size-5" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Monthly Chart */}
                <Card className="gap-0 overflow-hidden py-0">
                    <CardHeader className="border-b bg-muted/40 px-6 py-4">
                        <CardTitle className="text-base">
                            Grafik Pemasukan Bulanan ({year})
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Perbandingan akumulasi donasi dan sponsorship setiap bulan.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[340px] p-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyBreakdown}>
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
                                    tickFormatter={(val) => formatShortRupiah(Number(val))}
                                />
                                <Tooltip
                                    formatter={(val) => formatRupiah(Number(val))}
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

                {/* Breakdown Tables */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Rekap per Kampanye Donasi</CardTitle>
                            <CardDescription className="text-xs">
                                Donasi terverifikasi selama tahun {year}.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-muted/30">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="pl-6">Kampanye</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="pr-6 text-right">Terkumpul</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {campaignSummary.length > 0 ? (
                                        campaignSummary.map((item) => {
                                            const st = CAMPAIGN_STATUS_MAP[item.status] ?? {
                                                label: item.status,
                                                className: '',
                                            }
                                            const pct = calcProgress(
                                                item.collected_amount,
                                                item.target_amount,
                                            )
                                            return (
                                                <TableRow key={item.id}>
                                                    <TableCell className="pl-6 whitespace-normal">
                                                        <p className="font-medium text-foreground">
                                                            {item.title}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground tabular-nums">
                                                            {item.donations_count} donasi • {pct}% dari target
                                                        </p>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className={st.className}>
                                                            {st.label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="pr-6 text-right font-semibold tabular-nums">
                                                        {formatRupiah(item.collected_amount)}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={3}
                                                className="h-32 text-center text-muted-foreground"
                                            >
                                                Belum ada data kampanye.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Rekap Sponsor Lunas ({year})</CardTitle>
                            <CardDescription className="text-xs">
                                Mitra yang pembayarannya sudah berstatus Paid.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-muted/30">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="pl-6">Mitra</TableHead>
                                        <TableHead>Tier</TableHead>
                                        <TableHead className="pr-6 text-right">Kontribusi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paidSponsors.length > 0 ? (
                                        paidSponsors.map((sponsor) => {
                                            const tier = SPONSOR_TIER_MAP[sponsor.tier] ?? {
                                                label: sponsor.tier,
                                                className: '',
                                            }
                                            return (
                                                <TableRow key={sponsor.id}>
                                                    <TableCell className="pl-6 whitespace-normal">
                                                        <p className="font-medium text-foreground">
                                                            {sponsor.name}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground tabular-nums">
                                                            {sponsor.event_name || 'Umum'} • {sponsor.date}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className={tier.className}>
                                                            {tier.label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="pr-6 text-right font-semibold tabular-nums">
                                                        {formatRupiah(sponsor.amount)}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={3}
                                                className="h-32 text-center text-muted-foreground"
                                            >
                                                Belum ada sponsor lunas di tahun {year}.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    )
}
