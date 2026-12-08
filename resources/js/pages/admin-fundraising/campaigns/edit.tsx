import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft, HandCoins, Loader2, Save } from 'lucide-react'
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
import { Textarea } from '@/components/ui/textarea'
import AppLayout from '@/layouts/app-layout'

interface Campaign {
    id: number
    title: string
    description: string
    target_amount: number
    start_date: string
    end_date: string
    status: string
}

export default function Edit({ campaign }: { campaign: Campaign }) {
    const { data, setData, put, processing, errors } = useForm({
        title: campaign.title,
        description: campaign.description,
        target_amount: String(campaign.target_amount),
        start_date: campaign.start_date,
        end_date: campaign.end_date,
        status: campaign.status,
    })

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        put(`/admin-fundraising/campaigns/${campaign.id}`)
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Fundraising Dashboard', href: '/admin-fundraising/dashboard' },
                { title: 'Kampanye Donasi', href: '/admin-fundraising/campaigns' },
                {
                    title: 'Edit Kampanye',
                    href: `/admin-fundraising/campaigns/${campaign.id}/edit`,
                },
            ]}
        >
            <Head title={`Edit Kampanye - ${campaign.title}`} />

            <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Edit Kampanye Donasi
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Perbarui target dana, status, atau periode kampanye.
                            </p>
                        </div>
                        <Button asChild variant="outline" size="sm" className="w-fit shrink-0">
                            <Link href="/admin-fundraising/campaigns">
                                <ArrowLeft />
                                Kembali
                            </Link>
                        </Button>
                    </div>

                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex size-9 items-center justify-center rounded-lg border bg-background">
                                    <HandCoins className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <CardTitle className="text-base">Informasi Kampanye</CardTitle>
                                    <CardDescription className="text-xs">
                                        Ubah detail kampanye berikut sesuai kebutuhan.
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-5 p-6">
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    Judul Kampanye <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    aria-invalid={Boolean(errors.title)}
                                />
                                {errors.title && (
                                    <p className="text-xs font-medium text-destructive">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="target_amount">
                                        Target Dana (Rp) <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="target_amount"
                                        type="number"
                                        min={1000}
                                        step={1000}
                                        value={data.target_amount}
                                        onChange={(e) => setData('target_amount', e.target.value)}
                                        aria-invalid={Boolean(errors.target_amount)}
                                    />
                                    {errors.target_amount && (
                                        <p className="text-xs font-medium text-destructive">
                                            {errors.target_amount}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(val) => setData('status', val)}
                                    >
                                        <SelectTrigger id="status" className="dark:bg-input/30">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Aktif</SelectItem>
                                            <SelectItem value="completed">Tercapai</SelectItem>
                                            <SelectItem value="closed">Ditutup</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="start_date">Tanggal Mulai (Opsional)</Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) => setData('start_date', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="end_date">Tanggal Berakhir (Opsional)</Label>
                                    <Input
                                        id="end_date"
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) => setData('end_date', e.target.value)}
                                        aria-invalid={Boolean(errors.end_date)}
                                    />
                                    {errors.end_date && (
                                        <p className="text-xs font-medium text-destructive">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Deskripsi &amp; Tujuan Dana</Label>
                                <Textarea
                                    id="description"
                                    rows={4}
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                />
                            </div>
                        </CardContent>

                        <CardFooter className="flex flex-col-reverse gap-3 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:justify-end">
                            <Button asChild variant="outline" className="w-full sm:w-auto">
                                <Link href="/admin-fundraising/campaigns">Batal</Link>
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
                                        Perbarui Kampanye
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
