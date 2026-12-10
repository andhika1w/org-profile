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

interface User {
    id: number
    name: string
    email: string
    usertype: string
    division: string | null
    created_at: string
}

interface Props {
    users: User[]
    divisions: Record<string, string>
}

export default function Index({ users, divisions }: Props) {
    const { flash } = usePage().props as {
        flash?: { success?: string | null }
    }

    const [searchTerm, setSearchTerm] = useState('')
    const [divisionFilter, setDivisionFilter] = useState('all')
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [userToDelete, setUserToDelete] = useState<number | null>(null)

    const confirmDelete = (id: number) => {
        setUserToDelete(id)
        setIsDeleteOpen(true)
    }

    const executeDelete = () => {
        if (userToDelete) {
            router.delete(`/super-admin/users/${userToDelete}`, {
                onSuccess: () => {
                    setIsDeleteOpen(false)
                    setUserToDelete(null)
                },
            })
        }
    }

    const getRoleBadge = (usertype: string) => {
        switch (usertype) {
            case 'super-admin':
                return (
                    <Badge
                        variant="outline"
                        className="border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-300"
                    >
                        Ketua Umum
                    </Badge>
                )
            case 'admin-publika':
                return (
                    <Badge
                        variant="outline"
                        className="border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300"
                    >
                        Koor Publika
                    </Badge>
                )
            case 'admin-HRP':
                return (
                    <Badge
                        variant="outline"
                        className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                        Koor HRP
                    </Badge>
                )
            case 'admin-fundraising':
                return (
                    <Badge
                        variant="outline"
                        className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                    >
                        Koor Fundraising
                    </Badge>
                )
            case 'member':
                return <Badge variant="secondary">Anggota</Badge>
            default:
                return <Badge variant="outline">{usertype}</Badge>
        }
    }

    const getDivisionBadge = (division: string | null) => {
        if (!division) {
            return (
                <span className="text-xs italic text-muted-foreground">
                    Belum ditempatkan
                </span>
            )
        }

        const colorMap: Record<string, string> = {
            BPH: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-300',
            Publika: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300',
            HRP: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300',
            Fundraising: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300',
            RITEK: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800/60 dark:bg-cyan-950/50 dark:text-cyan-300',
        }

        return (
            <Badge variant="outline" className={colorMap[division] ?? ''}>
                <Building2 />
                {division}
            </Badge>
        )
    }

    const filteredUsers = users.filter((user) => {
        const query = searchTerm.toLowerCase()
        const matchesSearch =
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            user.usertype.toLowerCase().includes(query) ||
            (user.division ?? '').toLowerCase().includes(query)

        const matchesDivision =
            divisionFilter === 'all'
                ? true
                : divisionFilter === 'unassigned'
                  ? !user.division
                  : user.division === divisionFilter

        return matchesSearch && matchesDivision
    })

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Manajemen Akun & Koor', href: '/super-admin/users' },
            ]}
        >
            <Head title="Manajemen Akun & Koordinator" />

            <div className="space-y-6 p-4 sm:p-6">
                <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Manajemen Akun &amp; Koordinator Divisi
                            </h1>
                            <Badge variant="secondary" className="tabular-nums">
                                {filteredUsers.length} akun
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Kelola akun anggota, hak akses koordinator, dan penempatan divisi HMTI.
                        </p>
                    </div>

                    <Button asChild className="w-full shrink-0 sm:w-auto">
                        <Link href="/super-admin/users/create">
                            <Plus />
                            Tambah Akun
                        </Link>
                    </Button>
                </div>

                {flash?.success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* Search & Division Filter */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Cari nama, email, role, atau divisi..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <Select value={divisionFilter} onValueChange={setDivisionFilter}>
                        <SelectTrigger className="w-full sm:w-56 dark:bg-input/30">
                            <SelectValue placeholder="Filter divisi" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Divisi</SelectItem>
                            {Object.entries(divisions).map(([key, label]) => (
                                <SelectItem key={key} value={key}>
                                    {label}
                                </SelectItem>
                            ))}
                            <SelectItem value="unassigned">Belum Ditempatkan</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Users Table */}
                <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="py-3.5 pl-6">Nama</TableHead>
                                <TableHead className="py-3.5">Email</TableHead>
                                <TableHead className="w-40 py-3.5">Role</TableHead>
                                <TableHead className="w-44 py-3.5">Divisi</TableHead>
                                <TableHead className="hidden w-40 py-3.5 md:table-cell">
                                    Tanggal Dibuat
                                </TableHead>
                                <TableHead className="w-[76px] py-3.5 pr-6 text-center">
                                    Aksi
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="py-4 pl-6 font-medium text-foreground">
                                            {user.name}
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {user.email}
                                        </TableCell>
                                        <TableCell>{getRoleBadge(user.usertype)}</TableCell>
                                        <TableCell>{getDivisionBadge(user.division)}</TableCell>
                                        <TableCell className="hidden text-sm text-muted-foreground tabular-nums md:table-cell">
                                            {new Date(user.created_at).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </TableCell>
                                        <TableCell className="pr-6 text-center align-middle">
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
                                                        Opsi Akun
                                                    </DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem asChild className="cursor-pointer">
                                                        <Link href={`/super-admin/users/${user.id}/edit`}>
                                                            <Pencil />
                                                            Edit Akun
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => confirmDelete(user.id)}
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
                                ))
                            ) : (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                                            <div className="mb-3 flex size-12 items-center justify-center rounded-full border bg-muted/50">
                                                <Inbox className="size-6" />
                                            </div>
                                            <p className="text-base font-medium text-foreground">
                                                Tidak ada akun ditemukan
                                            </p>
                                            <p className="mt-1 text-sm">
                                                Coba sesuaikan filter atau tambahkan akun baru.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Akun Ini?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Pengguna tersebut tidak akan dapat login lagi ke sistem HMTI.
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
