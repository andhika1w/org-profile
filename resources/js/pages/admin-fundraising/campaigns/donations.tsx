import { Head, Link, router, useForm, usePage } from '@inertiajs/react'
import {
    ArrowLeft,
    CheckCircle2,
    Inbox,
    Loader2,
    Plus,
    Trash2,
} from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { Textarea } from '@/components/ui/textarea'
import AppLayout from '@/layouts/app-layout'
import {
    calcProgress,
    CAMPAIGN_STATUS_MAP,
    formatRupiah,
    PAYMENT_METHOD_LABELS,
} from '@/lib/fundraising'

interface CampaignDetail {
    id: number
    title: string
    description: string | null
    target_amount: number
    collected_amount: number
    pending_amount: number
    status: string
    start_date: string | null
    end_date: string | null
}

interface DonationItem {
    id: number
    donor_name: string
    donor_email: string | null
    donor_phone: string | null
    amount: number
    payment_method: string
    status: 'pending' | 'verified' | 'rejected'
    donated_at: string
    notes: string | null
}

interface Props {
    campaign: CampaignDetail
    donations: DonationItem[]
}

export default function Donations({ campaign, donations }: Props) {
    const { flash } = usePage().props as {
        flash?: { success?: string | null }
    }

    const [isAddOpen, setIsAddOpen] = useState(false)
    const [donationToDelete, setDonationToDelete] = useState<DonationItem | null>(null)

    const today = new Date().toISOString().split('T')[0]

    const { data, setData, post, processing, errors, reset } = useForm({
        donor_name: '',
        donor_email: '',
        donor_phone: '',
        amount: '',
        payment_method: 'transfer',
        status: 'verified',
        donated_at: today,
        notes: '',
    })

    const pct = calcProgress(campaign.collected_amount, campaign.target_amount)
    const campaignStatus = CAMPAIGN_STATUS_MAP[campaign.status] ?? {
        label: campaign.status,
        className: '',
    }

    const handleAddDonation = (e: FormEvent) => {
        e.preventDefault()
        post(`/admin-fundraising/campaigns/${campaign.id}/donations`, {
            onSuccess: () => {
                reset()
                setData('donated_at', today)
                setIsAddOpen(false)
            },
        })
    }

    const handleStatusChange = (donationId: number, status: string) => {
        router.patch(
            `/admin-fundraising/donations/${donationId}/status`,
            { status },
            { preserveScroll: true },
        )
    }

    const executeDelete = () => {
        if (!donationToDelete) return
        router.delete(`/admin-fundraising/donations/${donationToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => setDonationToDelete(null),
        })
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
                { title: 'Kampanye Donasi', href: '/admin-fundraising/campaigns' },
                {
                    title: campaign.title,
                    href: `/admin-fundraising/campaigns/${campaign.id}/donations`,
                },
            ]}
        >
            <Head title={`Donatur - ${campaign.title}`} />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                {campaign.title}
                            </h1>
                            <Badge variant="outline" className={campaignStatus.className}>
                                {campaignStatus.label}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Catat donatur baru, verifikasi pembayaran, dan pantau progres target dana.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Button asChild variant="outline" size="sm">
                            <Link href="/admin-fundraising/campaigns">
                                <ArrowLeft />
                                Kembali
                            </Link>
                        </Button>
                        <Button size="sm" onClick={() => setIsAddOpen(true)}>
                            <Plus />
                            Catat Donasi
                        </Button>
                    </div>
                </div>

                {flash?.success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* Progress Summary Card */}
                <Card className="gap-0 py-0">
                    <CardContent className="space-y-4 p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Terkumpul (Terverifikasi)
                                </p>
                                <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                                    {formatRupiah(campaign.collected_amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Target Dana
                                </p>
                                <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                                    {formatRupiah(campaign.target_amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Menunggu Verifikasi
                                </p>
                                <p className="mt-1 text-2xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
                                    {formatRupiah(campaign.pending_amount)}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                                <span>Progres Capaian</span>
                                <span className="font-semibold text-foreground">{pct}%</span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Donations Table */}
                <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="py-3.5 pl-6">Donatur</TableHead>
                                <TableHead className="py-3.5">Metode</TableHead>
                                <TableHead className="py-3.5">Tanggal</TableHead>
                                <TableHead className="py-3.5 text-right">Nominal</TableHead>
                                <TableHead className="w-40 py-3.5">Status</TableHead>
                                <TableHead className="w-[68px] py-3.5 pr-6 text-center">Hapus</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {donations.length > 0 ? (
                                donations.map((donation) => (
                                    <TableRow key={donation.id}>
                                        <TableCell className="py-4 pl-6 whitespace-normal">
                                            <div className="space-y-0.5">
                                                <p className="font-medium text-foreground">
                                                    {donation.donor_name}
                                                </p>
                                                {(donation.donor_email || donation.donor_phone) && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {[donation.donor_email, donation.donor_phone]
                                                            .filter(Boolean)
                                                            .join(' • ')}
                                                    </p>
                                                )}
                                                {donation.notes && (
                                                    <p className="text-xs italic text-muted-foreground">
                                                        &ldquo;{donation.notes}&rdquo;
                                                    </p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {PAYMENT_METHOD_LABELS[donation.payment_method] ??
                                                donation.payment_method}
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground tabular-nums">
                                            {donation.donated_at}
                                        </TableCell>
                                        <TableCell className="text-right font-semibold text-foreground tabular-nums">
                                            {formatRupiah(donation.amount)}
                                        </TableCell>
                                        <TableCell>
                                            <Select
                                                value={donation.status}
                                                onValueChange={(val) =>
                                                    handleStatusChange(donation.id, val)
                                                }
                                            >
                                                <SelectTrigger className="h-8 text-xs dark:bg-input/30">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="verified">
                                                        Terverifikasi
                                                    </SelectItem>
                                                    <SelectItem value="pending">Pending</SelectItem>
                                                    <SelectItem value="rejected">Ditolak</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell className="pr-6 text-center">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                onClick={() => setDonationToDelete(donation)}
                                                aria-label={`Hapus donasi ${donation.donor_name}`}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={6} className="h-52 text-center">
                                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                                            <Inbox className="mb-2 size-7 opacity-40" />
                                            <p className="text-sm font-medium text-foreground">
                                                Belum ada donatur tercatat
                                            </p>
                                            <p className="mt-1 text-xs">
                                                Klik tombol &ldquo;Catat Donasi&rdquo; untuk menambahkan transaksi masuk.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Add Donation Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    <form onSubmit={handleAddDonation} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>Catat Donasi Baru</DialogTitle>
                            <DialogDescription>
                                Tambahkan transaksi donasi untuk kampanye {campaign.title}.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-1">
                            <div className="space-y-2">
                                <Label htmlFor="donor_name">
                                    Nama Donatur <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="donor_name"
                                    placeholder="Nama donatur / Hamba Allah"
                                    value={data.donor_name}
                                    onChange={(e) => setData('donor_name', e.target.value)}
                                    aria-invalid={Boolean(errors.donor_name)}
                                />
                                {errors.donor_name && (
                                    <p className="text-xs text-destructive">{errors.donor_name}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="amount">
                                        Nominal (Rp) <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        min={1000}
                                        step={1000}
                                        placeholder="100000"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        aria-invalid={Boolean(errors.amount)}
                                    />
                                    {errors.amount && (
                                        <p className="text-xs text-destructive">{errors.amount}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="donated_at">
                                        Tanggal Donasi <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="donated_at"
                                        type="date"
                                        value={data.donated_at}
                                        onChange={(e) => setData('donated_at', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="payment_method">Metode Pembayaran</Label>
                                    <Select
                                        value={data.payment_method}
                                        onValueChange={(val) => setData('payment_method', val)}
                                    >
                                        <SelectTrigger id="payment_method" className="dark:bg-input/30">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="transfer">Transfer Bank</SelectItem>
                                            <SelectItem value="qris">QRIS</SelectItem>
                                            <SelectItem value="ewallet">E-Wallet</SelectItem>
                                            <SelectItem value="cash">Tunai</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="donation_status">Status</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(val) => setData('status', val)}
                                    >
                                        <SelectTrigger id="donation_status" className="dark:bg-input/30">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="verified">Terverifikasi</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="rejected">Ditolak</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="donor_email">Email (Opsional)</Label>
                                    <Input
                                        id="donor_email"
                                        type="email"
                                        placeholder="donatur@example.com"
                                        value={data.donor_email}
                                        onChange={(e) => setData('donor_email', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="donor_phone">No. HP / WA (Opsional)</Label>
                                    <Input
                                        id="donor_phone"
                                        placeholder="08..."
                                        value={data.donor_phone}
                                        onChange={(e) => setData('donor_phone', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">Catatan (Opsional)</Label>
                                <Textarea
                                    id="notes"
                                    rows={2}
                                    placeholder="Nomor referensi transfer atau pesan donatur..."
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                />
                            </div>
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? (
                                    <>
                                        <Loader2 className="animate-spin" />
                                        Menyimpan...
                                    </>
                                ) : (
                                    'Simpan Donasi'
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog
                open={Boolean(donationToDelete)}
                onOpenChange={(open) => {
                    if (!open) setDonationToDelete(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Catatan Donasi?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Donasi dari{' '}
                            <span className="font-medium text-foreground">
                                {donationToDelete?.donor_name}
                            </span>{' '}
                            sebesar {formatRupiah(donationToDelete?.amount ?? 0)} akan dihapus.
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
