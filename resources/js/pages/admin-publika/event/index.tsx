import { Head, Link, router } from '@inertiajs/react'
import {
    Calendar,
    CheckCircle2,
    Clock,
    Eye,
    Inbox,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Trash2,
    Users,
    X,
    XCircle,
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import AppLayout from '@/layouts/app-layout'
import type { BreadcrumbItem } from '@/types'

interface Event {
    id: number
    name: string
    description: string
    image: string | null
    status: 'open' | 'closed' | 'coming_soon'
    is_public: boolean
    max_participants: number | null
    participants_count?: number
    meta_title?: string | null
    meta_description?: string | null
    keywords?: string | null
}

interface PaginatedData<T> {
    data: T[]
    links: { url: string | null; label: string; active: boolean }[]
    from: number | null
    to: number | null
    total: number
}

interface Props {
    events: PaginatedData<Event>
    filters: { search?: string }
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin-publika/dashboard' },
    { title: 'Event Organisasi', href: '/admin-publika/event' },
]

function EventStatusBadge({ status }: { status: Event['status'] }) {
    if (status === 'open') {
        return (
            <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
                <CheckCircle2 />
                Dibuka
            </Badge>
        )
    }

    if (status === 'coming_soon') {
        return (
            <Badge
                variant="outline"
                className="border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-300"
            >
                <Clock />
                Coming Soon
            </Badge>
        )
    }

    return (
        <Badge
            variant="outline"
            className="border-red-200 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300"
        >
            <XCircle />
            Ditutup
        </Badge>
    )
}

function SeoBadge({ label, filled }: { label: string; filled: boolean }) {
    return (
        <Badge
            variant="outline"
            className={
                filled
                    ? 'border-emerald-200 bg-emerald-50 text-[11px] text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-border bg-muted/60 text-[11px] text-muted-foreground'
            }
        >
            {filled ? <CheckCircle2 /> : <XCircle />}
            {label}
        </Badge>
    )
}

export default function Index({ events, filters }: Props) {
    const [searchTerm, setSearchTerm] = useState(filters?.search || '')
    const isFirstRender = useRef(true)

    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [eventToDelete, setEventToDelete] = useState<Event | null>(null)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }

        const timeoutId = setTimeout(() => {
            router.get(
                '/admin-publika/event',
                searchTerm ? { search: searchTerm } : {},
                { preserveState: true, preserveScroll: true, replace: true },
            )
        }, 300)

        return () => clearTimeout(timeoutId)
    }, [searchTerm])

    const handleView = (event: Event) => {
        setSelectedEvent(event)
        setIsViewOpen(true)
    }

    const confirmDelete = (event: Event) => {
        setEventToDelete(event)
        setIsDeleteOpen(true)
    }

    const executeDelete = () => {
        if (eventToDelete) {
            router.delete(`/admin-publika/event/${eventToDelete.id}`, {
                onSuccess: () => {
                    setIsDeleteOpen(false)
                    setEventToDelete(null)
                },
            })
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen Event" />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Page Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Manajemen Event
                            </h1>
                            <Badge variant="secondary" className="tabular-nums">
                                {events.total} event
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Kelola daftar event, kuota pendaftaran, dan kelengkapan metadata SEO.
                        </p>
                    </div>

                    <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
                        <div className="relative w-full sm:w-72">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Cari nama atau deskripsi..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pr-9 pl-9"
                            />
                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                                    aria-label="Hapus pencarian"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>

                        <Button asChild className="w-full shrink-0 sm:w-auto">
                            <Link href="/admin-publika/event/create">
                                <Plus />
                                Buat Event
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Table Container */}
                <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-[120px] py-3.5 pl-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Cover
                                </TableHead>
                                <TableHead className="py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Informasi Event
                                </TableHead>
                                <TableHead className="hidden w-44 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
                                    Status & Kuota
                                </TableHead>
                                <TableHead className="hidden w-40 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:table-cell">
                                    Status SEO
                                </TableHead>
                                <TableHead className="w-[76px] py-3.5 pr-6 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Aksi
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {events.data.length > 0 ? (
                                events.data.map((event) => (
                                    <TableRow key={event.id} className="group">
                                        {/* COVER */}
                                        <TableCell className="py-4 pl-6 align-middle">
                                            <div className="h-16 w-24 overflow-hidden rounded-lg border bg-muted">
                                                {event.image ? (
                                                    <img
                                                        src={`/storage/${event.image}`}
                                                        alt={event.name}
                                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                                        <Calendar className="size-5" />
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>

                                        {/* INFO */}
                                        <TableCell className="py-4 align-middle whitespace-normal">
                                            <div className="max-w-xl space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-sm font-semibold leading-snug text-foreground sm:text-base">
                                                        {event.name}
                                                    </span>
                                                    {!event.is_public && (
                                                        <Badge variant="outline" className="text-[11px]">
                                                            Privat
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                                    {event.description}
                                                </p>

                                                {/* Mobile compact status & quota */}
                                                <div className="flex flex-wrap items-center gap-2 pt-1 md:hidden">
                                                    <EventStatusBadge status={event.status} />
                                                    <span className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                                                        <Users className="size-3" />
                                                        {event.participants_count ?? 0}
                                                        {event.max_participants
                                                            ? ` / ${event.max_participants}`
                                                            : ' peserta'}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        {/* STATUS & QUOTA */}
                                        <TableCell className="hidden py-4 align-middle md:table-cell">
                                            <div className="flex flex-col items-start gap-2">
                                                <EventStatusBadge status={event.status} />
                                                <div className="inline-flex w-fit items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 text-xs font-medium text-muted-foreground tabular-nums">
                                                    <Users className="size-3.5" />
                                                    <span>
                                                        {event.participants_count ?? 0}
                                                        {event.max_participants
                                                            ? ` / ${event.max_participants}`
                                                            : ' peserta'}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        {/* SEO STATUS */}
                                        <TableCell className="hidden py-4 align-middle lg:table-cell">
                                            <div className="flex flex-col items-start gap-1.5">
                                                <SeoBadge
                                                    label="Meta Title"
                                                    filled={Boolean(event.meta_title)}
                                                />
                                                <SeoBadge
                                                    label="Meta Desc"
                                                    filled={Boolean(event.meta_description)}
                                                />
                                            </div>
                                        </TableCell>

                                        {/* ACTIONS */}
                                        <TableCell className="py-4 pr-6 text-center align-middle">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-muted-foreground hover:text-foreground"
                                                        aria-label={`Opsi untuk ${event.name}`}
                                                    >
                                                        <MoreHorizontal className="size-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                                                        Opsi Event
                                                    </DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => handleView(event)}
                                                        className="cursor-pointer"
                                                    >
                                                        <Eye />
                                                        Lihat Detail
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild className="cursor-pointer">
                                                        <Link href={`/admin-publika/event/${event.id}/participants`}>
                                                            <Users />
                                                            Daftar Pendaftar
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild className="cursor-pointer">
                                                        <Link href={`/admin-publika/event/${event.id}/edit`}>
                                                            <Pencil />
                                                            Edit Event
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => confirmDelete(event)}
                                                        variant="destructive"
                                                        className="cursor-pointer"
                                                    >
                                                        <Trash2 />
                                                        Hapus Event
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={5} className="h-64 text-center whitespace-normal">
                                        <div className="flex flex-col items-center justify-center px-4 text-muted-foreground">
                                            <div className="mb-3 flex size-12 items-center justify-center rounded-full border bg-muted/50">
                                                <Inbox className="size-6" />
                                            </div>
                                            <p className="text-base font-medium text-foreground">
                                                {searchTerm
                                                    ? 'Event tidak ditemukan'
                                                    : 'Belum ada event'}
                                            </p>
                                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                                {searchTerm
                                                    ? `Tidak ada event yang cocok dengan kata kunci "${searchTerm}".`
                                                    : 'Mulai dengan membuat event pertama untuk ditampilkan ke publik.'}
                                            </p>
                                            {searchTerm ? (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-4"
                                                    onClick={() => setSearchTerm('')}
                                                >
                                                    Reset Pencarian
                                                </Button>
                                            ) : (
                                                <Button asChild size="sm" className="mt-4">
                                                    <Link href="/admin-publika/event/create">
                                                        <Plus />
                                                        Buat Event Baru
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* PAGINATION SECTION */}
                    {events.links.length > 3 && (
                        <div className="flex flex-col items-center justify-between gap-4 border-t bg-muted/30 px-6 py-4 sm:flex-row">
                            <p className="text-sm text-muted-foreground tabular-nums">
                                Menampilkan{' '}
                                <span className="font-medium text-foreground">
                                    {events.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-foreground">
                                    {events.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-foreground">
                                    {events.total}
                                </span>{' '}
                                total event
                            </p>

                            <div className="flex items-center overflow-hidden rounded-lg border bg-background shadow-xs">
                                {events.links.map((link, index) => {
                                    const label = link.label
                                        .replace('&laquo; Previous', '«')
                                        .replace('Next &raquo;', '»')

                                    return link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            preserveScroll
                                            className={`border-r px-3 py-1.5 text-sm transition-colors last:border-r-0 ${
                                                link.active
                                                    ? 'bg-primary font-medium text-primary-foreground'
                                                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                            }`}
                                        >
                                            {label}
                                        </Link>
                                    ) : (
                                        <span
                                            key={index}
                                            className="cursor-not-allowed border-r bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground/50 last:border-r-0"
                                        >
                                            {label}
                                        </span>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* DETAIL DIALOG */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl">{selectedEvent?.name}</DialogTitle>
                        <DialogDescription>
                            Detail informasi event, status pendaftaran, dan metadata SEO.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedEvent && (
                        <div className="space-y-5">
                            {selectedEvent.image && (
                                <div className="aspect-video w-full overflow-hidden rounded-xl border bg-muted">
                                    <img
                                        src={`/storage/${selectedEvent.image}`}
                                        alt={selectedEvent.name}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Status & Quota Summary */}
                            <div className="flex flex-wrap items-center gap-2">
                                <EventStatusBadge status={selectedEvent.status} />
                                <Badge variant="secondary" className="tabular-nums">
                                    <Users />
                                    {selectedEvent.participants_count ?? 0}
                                    {selectedEvent.max_participants
                                        ? ` / ${selectedEvent.max_participants} peserta`
                                        : ' peserta'}
                                </Badge>
                                <Badge variant="outline">
                                    {selectedEvent.is_public ? 'Publik' : 'Privat'}
                                </Badge>
                            </div>

                            {/* Description Box */}
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium text-foreground">
                                    Deskripsi Event
                                </h4>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                        {selectedEvent.description}
                                    </p>
                                </div>
                            </div>

                            {/* SEO Metadata */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5 rounded-lg border bg-card p-3.5">
                                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        SEO Meta Title
                                    </h4>
                                    <p className="text-sm font-medium text-foreground">
                                        {selectedEvent.meta_title || (
                                            <span className="font-normal italic text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="space-y-1.5 rounded-lg border bg-card p-3.5">
                                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        SEO Meta Description
                                    </h4>
                                    <p className="text-sm text-foreground">
                                        {selectedEvent.meta_description || (
                                            <span className="italic text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="space-y-1.5 rounded-lg border bg-card p-3.5 sm:col-span-2">
                                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Keywords
                                    </h4>
                                    <p className="text-sm text-foreground">
                                        {selectedEvent.keywords || (
                                            <span className="italic text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedEvent && (
                        <DialogFooter className="gap-2 pt-2">
                            <Button asChild variant="outline">
                                <Link href={`/admin-publika/event/${selectedEvent.id}/participants`}>
                                    <Users />
                                    Lihat Pendaftar
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href={`/admin-publika/event/${selectedEvent.id}/edit`}>
                                    <Pencil />
                                    Edit Event
                                </Link>
                            </Button>
                        </DialogFooter>
                    )}
                </DialogContent>
            </Dialog>

            {/* DELETE CONFIRMATION ALERT */}
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Event Ini?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Event{' '}
                            <span className="font-medium text-foreground">
                                {eventToDelete?.name}
                            </span>{' '}
                            beserta gambar dan data terkait akan dihapus permanen.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={executeDelete}
                            className="bg-destructive text-white hover:bg-destructive/90"
                        >
                            Ya, Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    )
}
