import { Link, useForm } from '@inertiajs/react'
import {
    ArrowLeft,
    Image as ImageIcon,
    Loader2,
    Plus,
    RotateCcw,
    Save,
    Trash2,
    Upload,
} from 'lucide-react'
import type { ChangeEvent, FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Event, RegistrationField } from '@/types/event'

interface EventFormData {
    _method?: 'put' | 'post'
    name: string
    description: string
    image: File | null
    registration_fields: RegistrationField[]
    status: 'open' | 'closed' | 'coming_soon'
    max_participants: number | ''
    is_public: boolean
    meta_title: string
    meta_description: string
    keywords: string
}

type Props = {
    event?: Event
    url: string
    method: 'post' | 'put'
}

export default function EventForm({ event, url, method }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const { data, setData, post, processing, errors } = useForm<EventFormData>({
        _method: method === 'put' ? 'put' : undefined,
        name: event?.name ?? '',
        description: event?.description ?? '',
        image: null,
        registration_fields: event?.registration_fields ?? [
            { name: 'Nama Lengkap', type: 'text', required: true },
        ],
        status: event?.status ?? 'coming_soon',
        max_participants: event?.max_participants ?? '',
        is_public: event?.is_public ?? true,
        meta_title: event?.meta_title ?? '',
        meta_description: event?.meta_description ?? '',
        keywords: event?.keywords ?? '',
    })

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    const activeImageUrl = previewUrl ?? (event?.image ? `/storage/${event.image}` : null)

    const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newName = e.target.value
        setData('name', newName)
        if (!event) {
            setData('meta_title', newName.replace(/\s+/g, '-').toLowerCase())
        }
    }

    const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const newDesc = e.target.value
        setData('description', newDesc)
        if (!event) {
            setData('meta_description', newDesc.substring(0, 160))
        }
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null
        if (file) {
            setData('image', file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const clearSelectedImage = () => {
        setData('image', null)
        setPreviewUrl(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const addField = () => {
        const newFields = [
            ...data.registration_fields,
            { name: '', type: 'text', required: true } as RegistrationField,
        ]
        setData('registration_fields', newFields)
    }

    const removeField = (index: number) => {
        const newFields = data.registration_fields.filter((_, i) => i !== index)
        setData('registration_fields', newFields)
    }

    const updateField = (index: number, field: Partial<RegistrationField>) => {
        const newFields = [...data.registration_fields]
        newFields[index] = { ...newFields[index], ...field }
        setData('registration_fields', newFields)
    }

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        post(url, {
            forceFormData: true,
            preserveScroll: true,
        })
    }

    return (
        <form onSubmit={submit} className="mx-auto max-w-7xl space-y-6 pb-10">
            {/* Page Header */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        {event ? 'Edit Event' : 'Buat Event Baru'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Lengkapi informasi detail event, form pendaftaran, banner, dan metadata SEO.
                    </p>
                </div>

                <div className="flex w-full items-center gap-3 sm:w-auto">
                    <Button asChild variant="outline" className="flex-1 sm:flex-none">
                        <Link href="/admin-publika/event">
                            <ArrowLeft />
                            Kembali
                        </Link>
                    </Button>
                    <Button
                        type="submit"
                        disabled={processing}
                        className="flex-1 sm:flex-none"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Menyimpan...
                            </>
                        ) : (
                            <>
                                <Save />
                                Simpan Event
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Left Column */}
                <div className="space-y-6 lg:col-span-2">
                    {/* General Information */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Informasi Umum</CardTitle>
                            <CardDescription className="text-xs">
                                Detail utama yang akan ditampilkan di halaman publik event.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="name">
                                        Nama Event <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        placeholder="Contoh: Webinar Cyber Security 2026"
                                        value={data.name}
                                        onChange={handleNameChange}
                                        aria-invalid={Boolean(errors.name)}
                                    />
                                    {errors.name && (
                                        <p className="text-xs font-medium text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status Pendaftaran</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(val: 'open' | 'closed' | 'coming_soon') =>
                                            setData('status', val)
                                        }
                                    >
                                        <SelectTrigger id="status" className="dark:bg-input/30">
                                            <SelectValue placeholder="Pilih Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="coming_soon">Coming Soon</SelectItem>
                                            <SelectItem value="open">Dibuka</SelectItem>
                                            <SelectItem value="closed">Ditutup</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-xs font-medium text-destructive">
                                            {errors.status}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="max_participants">
                                        Batas Peserta (Opsional)
                                    </Label>
                                    <Input
                                        id="max_participants"
                                        type="number"
                                        min={1}
                                        placeholder="Kosongkan jika tidak dibatasi"
                                        value={data.max_participants}
                                        onChange={(e) =>
                                            setData(
                                                'max_participants',
                                                e.target.value === ''
                                                    ? ''
                                                    : parseInt(e.target.value, 10),
                                            )
                                        }
                                        aria-invalid={Boolean(errors.max_participants)}
                                    />
                                    {errors.max_participants && (
                                        <p className="text-xs font-medium text-destructive">
                                            {errors.max_participants}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">
                                    Deskripsi Event <span className="text-destructive">*</span>
                                </Label>
                                <Textarea
                                    id="description"
                                    placeholder="Jelaskan detail event, agenda, pembicara, dsb..."
                                    rows={6}
                                    value={data.description}
                                    onChange={handleDescriptionChange}
                                    aria-invalid={Boolean(errors.description)}
                                />
                                {errors.description && (
                                    <p className="text-xs font-medium text-destructive">
                                        {errors.description}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Dynamic Form Builder */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b bg-muted/40 px-6 py-4">
                            <div className="space-y-0.5">
                                <CardTitle className="text-base">
                                    Form Pendaftaran Otomatis
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Tentukan kolom data yang wajib diisi oleh pendaftar event.
                                </CardDescription>
                            </div>
                            <Button
                                type="button"
                                onClick={addField}
                                variant="outline"
                                size="sm"
                                className="shrink-0"
                            >
                                <Plus />
                                Tambah Field
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4 p-6">
                            {data.registration_fields.map((field, index) => (
                                <div
                                    key={index}
                                    className="space-y-4 rounded-xl border bg-muted/20 p-4 transition-colors hover:border-foreground/20"
                                >
                                    <div className="flex flex-col gap-4 md:flex-row md:items-end">
                                        <div className="flex-1 space-y-2">
                                            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                Label Field
                                            </Label>
                                            <Input
                                                placeholder="Contoh: Nama Lengkap / Instansi"
                                                value={field.name}
                                                onChange={(e) =>
                                                    updateField(index, { name: e.target.value })
                                                }
                                            />
                                        </div>

                                        <div className="w-full space-y-2 md:w-44">
                                            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                Tipe Form
                                            </Label>
                                            <Select
                                                value={field.type}
                                                onValueChange={(
                                                    val: RegistrationField['type'],
                                                ) => updateField(index, { type: val })}
                                            >
                                                <SelectTrigger className="dark:bg-input/30">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="text">Text</SelectItem>
                                                    <SelectItem value="number">Numeric</SelectItem>
                                                    <SelectItem value="email">Email</SelectItem>
                                                    <SelectItem value="textarea">
                                                        Paragraph
                                                    </SelectItem>
                                                    <SelectItem value="select">Dropdown</SelectItem>
                                                    <SelectItem value="radio">
                                                        Radio Button
                                                    </SelectItem>
                                                    <SelectItem value="checkbox">Checkbox</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 md:justify-start">
                                            <div className="space-y-2">
                                                <Label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                    Wajib
                                                </Label>
                                                <div className="flex h-9 items-center px-1">
                                                    <Switch
                                                        checked={field.required}
                                                        onCheckedChange={(val) =>
                                                            updateField(index, { required: val })
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeField(index)}
                                                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                disabled={data.registration_fields.length === 1}
                                                aria-label="Hapus field"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    {['select', 'radio', 'checkbox'].includes(field.type) && (
                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                                Opsi Pilihan (Pisahkan dengan koma)
                                            </Label>
                                            <Input
                                                placeholder="Pilihan 1, Pilihan 2, Pilihan 3"
                                                value={field.options || ''}
                                                onChange={(e) =>
                                                    updateField(index, { options: e.target.value })
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-6 lg:col-span-1">
                    {/* Banner / Media */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Banner / Media</CardTitle>
                            <CardDescription className="text-xs">
                                Rasio 16:9 direkomendasikan (JPG, PNG, WEBP • Maks. 2MB).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 p-6">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={handleFileChange}
                            />

                            {activeImageUrl ? (
                                <div className="space-y-3">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="group relative block aspect-video w-full overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <img
                                            src={activeImageUrl}
                                            alt={data.name || 'Preview banner event'}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/55 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                            <Upload className="size-5" />
                                            <span className="text-xs font-medium">
                                                Klik untuk ganti gambar
                                            </span>
                                        </div>
                                    </button>

                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-xs text-muted-foreground">
                                            {data.image ? data.image.name : 'Banner saat ini'}
                                        </p>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {data.image && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={clearSelectedImage}
                                                    className="h-8 px-2.5 text-xs"
                                                >
                                                    <RotateCcw className="size-3.5" />
                                                    Batal
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="h-8 px-2.5 text-xs"
                                            >
                                                <Upload className="size-3.5" />
                                                Ganti
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="group flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-foreground/40 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <div className="flex size-10 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors group-hover:text-foreground">
                                        <ImageIcon className="size-5" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-medium text-foreground">
                                            Klik untuk upload banner
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            JPG, PNG, atau WEBP (maks. 2MB)
                                        </p>
                                    </div>
                                </button>
                            )}

                            {errors.image && (
                                <p className="text-xs font-medium text-destructive">
                                    {errors.image}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* SEO */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">SEO & Metadata</CardTitle>
                            <CardDescription className="text-xs">
                                Optimasi tampilan event di mesin pencari.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 p-6">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="meta_title"
                                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                                >
                                    Meta Title (URL Slug)
                                </Label>
                                <Input
                                    id="meta_title"
                                    value={data.meta_title}
                                    onChange={(e) => setData('meta_title', e.target.value)}
                                    placeholder="webinar-cyber-security-2026"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label
                                    htmlFor="meta_description"
                                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                                >
                                    Meta Description
                                </Label>
                                <Textarea
                                    id="meta_description"
                                    rows={4}
                                    value={data.meta_description}
                                    onChange={(e) => setData('meta_description', e.target.value)}
                                    placeholder="Tulis ringkasan singkat untuk hasil pencarian Google..."
                                    className="resize-none"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {data.meta_description.length}/160 karakter direkomendasikan.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    )
}
