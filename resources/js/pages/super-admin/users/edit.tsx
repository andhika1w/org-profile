import { Head, Link, useForm } from '@inertiajs/react'
import {
    ArrowLeft,
    Building2,
    Eye,
    EyeOff,
    Loader2,
    Save,
    ShieldCheck,
    UserCog,
} from 'lucide-react'
import { useState } from 'react'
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
import AppLayout from '@/layouts/app-layout'

interface User {
    id: number
    name: string
    email: string
    usertype: string
    division: string | null
}

interface Props {
    user: User
    divisions: Record<string, string>
}

const ROLE_DESCRIPTIONS: Record<string, string> = {
    'super-admin': 'Akses penuh ke seluruh panel Super Admin, statistik organisasi, dan manajemen akun.',
    'admin-publika': 'Mengelola event organisasi, peserta event, artikel blog, kategori, dan tag.',
    'admin-HRP': 'Mengelola data anggota HMTI (import/export CSV) serta open recruitment.',
    'admin-fundraising': 'Mengelola kampanye donasi, pencatatan donatur, sponsorship/mitra, dan laporan pemasukan.',
    member: 'Akses dashboard anggota dan pengaturan profil akun pribadi.',
}

const DEFAULT_ROLE_DIVISION: Record<string, string> = {
    'super-admin': 'BPH',
    'admin-publika': 'Publika',
    'admin-HRP': 'HRP',
    'admin-fundraising': 'Fundraising',
}

export default function Edit({ user, divisions }: Props) {
    const [showPassword, setShowPassword] = useState(false)
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false)

    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        usertype: user.usertype,
        division: user.division ?? '',
    })

    const handleRoleChange = (val: string) => {
        const defaultDivision = DEFAULT_ROLE_DIVISION[val]
        setData((prev) => ({
            ...prev,
            usertype: val,
            division: defaultDivision ?? prev.division,
        }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        put(`/super-admin/users/${user.id}`)
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Manajemen Akun & Koor', href: '/super-admin/users' },
                { title: 'Edit Akun', href: `/super-admin/users/${user.id}/edit` },
            ]}
        >
            <Head title={`Edit Akun - ${user.name}`} />

            <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Page Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Edit Akun
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Perbarui informasi profil, hak akses, atau divisi penempatan untuk{' '}
                                <span className="font-medium text-foreground">{user.name}</span>.
                            </p>
                        </div>

                        <Button asChild variant="outline" size="sm" className="w-fit shrink-0">
                            <Link href="/super-admin/users">
                                <ArrowLeft />
                                Kembali
                            </Link>
                        </Button>
                    </div>

                    {/* Main Form Card */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground shadow-xs">
                                    <UserCog className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <CardTitle className="text-base">Detail Akun &amp; Penempatan Divisi</CardTitle>
                                    <CardDescription className="text-xs">
                                        Ubah data akun dan divisi penempatan sesuai kebutuhan. Password bersifat opsional.
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6 p-6">
                            {/* Identitas */}
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">
                                            Nama Lengkap <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            autoComplete="name"
                                            placeholder="Masukkan nama lengkap"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            aria-invalid={Boolean(errors.name)}
                                            disabled={processing}
                                        />
                                        {errors.name && (
                                            <p className="text-xs font-medium text-destructive">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">
                                            Alamat Email <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            autoComplete="email"
                                            placeholder="nama@example.com"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            aria-invalid={Boolean(errors.email)}
                                            disabled={processing}
                                        />
                                        {errors.email && (
                                            <p className="text-xs font-medium text-destructive">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Role & Divisi */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="usertype">
                                            Role / Hak Akses <span className="text-destructive">*</span>
                                        </Label>
                                        <Select
                                            value={data.usertype}
                                            onValueChange={handleRoleChange}
                                            disabled={processing}
                                        >
                                            <SelectTrigger
                                                id="usertype"
                                                aria-invalid={Boolean(errors.usertype)}
                                                className="dark:bg-input/30"
                                            >
                                                <SelectValue placeholder="Pilih jabatan / hak akses" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="member">
                                                    Anggota (Member)
                                                </SelectItem>
                                                <SelectItem value="admin-publika">
                                                    Koor Publika (Publikasi &amp; Dokumentasi)
                                                </SelectItem>
                                                <SelectItem value="admin-HRP">
                                                    Koor HRP (Human Resource &amp; People)
                                                </SelectItem>
                                                <SelectItem value="admin-fundraising">
                                                    Koor Fundraising (Galang Dana &amp; Sponsorship)
                                                </SelectItem>
                                                <SelectItem value="super-admin">
                                                    Ketua Umum (Super Admin)
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {ROLE_DESCRIPTIONS[data.usertype] && (
                                            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                                                <span>{ROLE_DESCRIPTIONS[data.usertype]}</span>
                                            </p>
                                        )}
                                        {errors.usertype && (
                                            <p className="text-xs font-medium text-destructive">
                                                {errors.usertype}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="division">Divisi Penempatan</Label>
                                        <Select
                                            value={data.division || 'none'}
                                            onValueChange={(val) =>
                                                setData('division', val === 'none' ? '' : val)
                                            }
                                            disabled={processing}
                                        >
                                            <SelectTrigger
                                                id="division"
                                                aria-invalid={Boolean(errors.division)}
                                                className="dark:bg-input/30"
                                            >
                                                <SelectValue placeholder="Pilih divisi penempatan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    Belum Ditempatkan
                                                </SelectItem>
                                                {Object.entries(divisions).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                            <Building2 className="mt-0.5 size-3.5 shrink-0" />
                                            <span>
                                                Ubah divisi tempat anggota atau pengurus ini ditempatkan.
                                            </span>
                                        </p>
                                        {errors.division && (
                                            <p className="text-xs font-medium text-destructive">
                                                {errors.division}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Password Section */}
                            <div className="space-y-4">
                                <div>
                                    <h2 className="text-sm font-medium text-foreground">
                                        Ubah Password (Opsional)
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Biarkan kosong jika tidak ingin mengganti password saat ini.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="password">Password Baru</Label>
                                        <div className="relative">
                                            <Input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                placeholder="Minimal 8 karakter"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                aria-invalid={Boolean(errors.password)}
                                                disabled={processing}
                                                className="pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                                                aria-label={
                                                    showPassword
                                                        ? 'Sembunyikan password baru'
                                                        : 'Tampilkan password baru'
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="size-4" />
                                                ) : (
                                                    <Eye className="size-4" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="text-xs font-medium text-destructive">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password_confirmation">
                                            Konfirmasi Password Baru
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="password_confirmation"
                                                type={
                                                    showPasswordConfirmation ? 'text' : 'password'
                                                }
                                                autoComplete="new-password"
                                                placeholder="Ulangi password baru"
                                                value={data.password_confirmation}
                                                onChange={(e) =>
                                                    setData(
                                                        'password_confirmation',
                                                        e.target.value,
                                                    )
                                                }
                                                aria-invalid={Boolean(
                                                    errors.password_confirmation,
                                                )}
                                                disabled={processing}
                                                className="pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPasswordConfirmation((prev) => !prev)
                                                }
                                                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                                                aria-label={
                                                    showPasswordConfirmation
                                                        ? 'Sembunyikan konfirmasi password baru'
                                                        : 'Tampilkan konfirmasi password baru'
                                                }
                                            >
                                                {showPasswordConfirmation ? (
                                                    <EyeOff className="size-4" />
                                                ) : (
                                                    <Eye className="size-4" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.password_confirmation && (
                                            <p className="text-xs font-medium text-destructive">
                                                {errors.password_confirmation}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>

                        <CardFooter className="flex flex-col-reverse gap-3 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-end">
                            <Button
                                asChild
                                variant="outline"
                                className="w-full sm:w-auto"
                            >
                                <Link href="/super-admin/users">Batal</Link>
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full sm:w-auto"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="animate-spin" />
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <Save />
                                        Perbarui Akun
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
