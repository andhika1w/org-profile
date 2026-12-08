import { Link, useForm } from '@inertiajs/react'
import {
    ArrowLeft,
    Image as ImageIcon,
    Loader2,
    RotateCcw,
    Save,
    Upload,
} from 'lucide-react'
import type { ChangeEvent, FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import ReactQuill from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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

interface Category {
    id: number
    name: string
}

interface Tag {
    id: number
    name: string
}

interface Post {
    id: number
    title: string
    excerpt: string | null
    content: string
    thumbnail: string | null
    status: string
    category_id: number | null
    is_featured: boolean
    meta_title: string | null
    meta_description: string | null
    keywords: string | null
    tags?: Tag[]
}

interface PostFormData {
    _method?: 'put' | 'post'
    title: string
    excerpt: string
    content: string
    thumbnail: File | null
    status: string
    category_id: string
    tags: number[]
    is_featured: boolean
    meta_title: string
    meta_description: string
    keywords: string
}

interface Props {
    post?: Post
    categories: Category[]
    tags: Tag[]
    url: string
    method: 'post' | 'put'
}

export default function PostForm({ post, categories, tags, url, method }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const initialTags = post?.tags?.map((t) => t.id) || []

    const { data, setData, post: submitPost, processing, errors } = useForm<PostFormData>({
        _method: method === 'put' ? 'put' : undefined,
        title: post?.title ?? '',
        excerpt: post?.excerpt ?? '',
        content: post?.content ?? '',
        thumbnail: null,
        status: post?.status ?? 'draft',
        category_id: post?.category_id ? String(post.category_id) : '',
        tags: initialTags,
        is_featured: post?.is_featured ?? false,
        meta_title: post?.meta_title ?? '',
        meta_description: post?.meta_description ?? '',
        keywords: post?.keywords ?? '',
    })

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    const activeThumbnailUrl = previewUrl ?? (post?.thumbnail ? `/storage/${post.thumbnail}` : null)

    const handleTitleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value
        const seoFormatted = newTitle
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')

        setData((prev) => ({
            ...prev,
            title: newTitle,
            meta_title: post ? prev.meta_title : seoFormatted,
        }))
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null
        if (file) {
            setData('thumbnail', file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const clearSelectedThumbnail = () => {
        setData('thumbnail', null)
        setPreviewUrl(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const toggleTag = (tagId: number) => {
        const newTags = data.tags.includes(tagId)
            ? data.tags.filter((id) => id !== tagId)
            : [...data.tags, tagId]
        setData('tags', newTags)
    }

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        submitPost(url, { preserveScroll: true, forceFormData: true })
    }

    return (
        <form onSubmit={submit} className="mx-auto max-w-7xl space-y-6 pb-10">
            {/* Page Header */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        {post ? 'Edit Artikel' : 'Tulis Artikel Baru'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Susun konten artikel, atur publikasi, thumbnail, dan metadata SEO.
                    </p>
                </div>

                <div className="flex w-full items-center gap-3 sm:w-auto">
                    <Button asChild variant="outline" className="flex-1 sm:flex-none">
                        <Link href="/admin-publika/posts">
                            <ArrowLeft />
                            Batal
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
                                Simpan Artikel
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
                {/* Kolom Kiri (2/3) - Editor Konten & SEO */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Editor Konten */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Editor Konten</CardTitle>
                            <CardDescription className="text-xs">
                                Tulis judul, kutipan singkat, dan isi lengkap artikel Anda.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 p-6">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="title"
                                    className={errors.title ? 'text-destructive' : undefined}
                                >
                                    Judul Artikel <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    type="text"
                                    placeholder="Masukkan judul artikel yang menarik..."
                                    value={data.title}
                                    onChange={handleTitleChange}
                                    aria-invalid={Boolean(errors.title)}
                                />
                                {errors.title && (
                                    <p className="text-xs font-medium text-destructive">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="excerpt"
                                    className={errors.excerpt ? 'text-destructive' : undefined}
                                >
                                    Kutipan Singkat (Excerpt)
                                </Label>
                                <Textarea
                                    id="excerpt"
                                    rows={3}
                                    placeholder="Ringkasan singkat yang muncul di daftar artikel..."
                                    value={data.excerpt}
                                    onChange={(e) => setData('excerpt', e.target.value)}
                                    aria-invalid={Boolean(errors.excerpt)}
                                />
                                {errors.excerpt && (
                                    <p className="text-xs font-medium text-destructive">
                                        {errors.excerpt}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className={errors.content ? 'text-destructive' : undefined}>
                                    Isi Konten <span className="text-destructive">*</span>
                                </Label>
                                <div
                                    className={`overflow-hidden rounded-lg border bg-background text-foreground ${
                                        errors.content ? 'border-destructive' : 'border-input'
                                    } [&_.ql-container]:border-0 [&_.ql-container]:font-sans [&_.ql-editor]:min-h-[300px] [&_.ql-editor]:text-sm [&_.ql-editor]:leading-relaxed [&_.ql-editor.ql-blank::before]:not-italic [&_.ql-editor.ql-blank::before]:text-muted-foreground [&_.ql-fill]:fill-current [&_.ql-picker]:text-foreground [&_.ql-picker-options]:border-border [&_.ql-picker-options]:bg-popover [&_.ql-picker-options]:text-popover-foreground [&_.ql-stroke]:stroke-current [&_.ql-toolbar]:border-0 [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-border [&_.ql-toolbar]:bg-muted/40`}
                                >
                                    <ReactQuill
                                        theme="snow"
                                        placeholder="Mulai menulis isi artikel di sini..."
                                        value={data.content}
                                        onChange={(val) => setData('content', val)}
                                    />
                                </div>
                                {errors.content && (
                                    <p className="text-xs font-medium text-destructive">
                                        {errors.content}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* SEO & Meta */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">SEO &amp; Metadata</CardTitle>
                            <CardDescription className="text-xs">
                                Optimalkan tampilan artikel saat dibagikan dan dicari di Google.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="meta_title">Meta Title (Slug URL)</Label>
                                    <Input
                                        id="meta_title"
                                        type="text"
                                        placeholder="contoh-judul-artikel"
                                        value={data.meta_title}
                                        onChange={(e) => setData('meta_title', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="keywords">
                                        Keywords (Pisahkan dengan koma)
                                    </Label>
                                    <Input
                                        id="keywords"
                                        type="text"
                                        placeholder="informatika, teknologi, kegiatan"
                                        value={data.keywords}
                                        onChange={(e) => setData('keywords', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="meta_description">Meta Description</Label>
                                <Textarea
                                    id="meta_description"
                                    rows={3}
                                    placeholder="Deskripsi singkat artikel untuk mesin pencari..."
                                    value={data.meta_description}
                                    onChange={(e) => setData('meta_description', e.target.value)}
                                    className="resize-none"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {data.meta_description.length}/160 karakter direkomendasikan.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Kolom Kanan (1/3) - Publishing & Thumbnail */}
                <div className="space-y-6 lg:col-span-1">
                    {/* Publishing */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Publishing</CardTitle>
                            <CardDescription className="text-xs">
                                Pengaturan status terbit, kategori, dan tag artikel.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 p-6">
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(val) => setData('status', val)}
                                >
                                    <SelectTrigger id="status" className="dark:bg-input/30">
                                        <SelectValue placeholder="Pilih status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft (Konsep)</SelectItem>
                                        <SelectItem value="published">Published (Terbit)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3.5 py-3">
                                <div className="space-y-0.5">
                                    <Label
                                        htmlFor="is_featured"
                                        className="cursor-pointer text-sm font-medium"
                                    >
                                        Posting Unggulan
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Tampilkan di bagian highlight blog.
                                    </p>
                                </div>
                                <Switch
                                    id="is_featured"
                                    checked={data.is_featured}
                                    onCheckedChange={(checked) => setData('is_featured', checked)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category_id">Kategori</Label>
                                <Select
                                    value={data.category_id || 'none'}
                                    onValueChange={(val) =>
                                        setData('category_id', val === 'none' ? '' : val)
                                    }
                                >
                                    <SelectTrigger id="category_id" className="dark:bg-input/30">
                                        <SelectValue placeholder="Pilih kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Tanpa Kategori</SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.id} value={String(cat.id)}>
                                                {cat.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Tags</Label>
                                    {data.tags.length > 0 && (
                                        <span className="text-xs text-muted-foreground tabular-nums">
                                            {data.tags.length} dipilih
                                        </span>
                                    )}
                                </div>
                                <div className="max-h-48 space-y-2.5 overflow-y-auto rounded-lg border bg-muted/20 p-3">
                                    {tags.length > 0 ? (
                                        tags.map((tag) => (
                                            <div
                                                key={tag.id}
                                                className="flex items-center gap-2.5"
                                            >
                                                <Checkbox
                                                    id={`tag-${tag.id}`}
                                                    checked={data.tags.includes(tag.id)}
                                                    onCheckedChange={() => toggleTag(tag.id)}
                                                />
                                                <Label
                                                    htmlFor={`tag-${tag.id}`}
                                                    className="cursor-pointer text-sm font-normal"
                                                >
                                                    {tag.name}
                                                </Label>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="py-2 text-center text-xs text-muted-foreground">
                                            Belum ada tag tersedia.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Thumbnail & Media */}
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b bg-muted/40 px-6 py-4">
                            <CardTitle className="text-base">Thumbnail &amp; Media</CardTitle>
                            <CardDescription className="text-xs">
                                Rekomendasi rasio 16:9 (JPG, PNG, WEBP • Maks. 2MB).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 p-6">
                            <input
                                ref={fileInputRef}
                                id="thumbnail"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />

                            {activeThumbnailUrl ? (
                                <div className="space-y-3">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="group relative block aspect-video w-full overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <img
                                            src={activeThumbnailUrl}
                                            alt={data.title || 'Preview thumbnail artikel'}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/55 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                            <Upload className="size-5" />
                                            <span className="text-xs font-medium">
                                                Klik untuk ganti thumbnail
                                            </span>
                                        </div>
                                    </button>

                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-xs text-muted-foreground">
                                            {data.thumbnail
                                                ? data.thumbnail.name
                                                : 'Thumbnail saat ini'}
                                        </p>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {data.thumbnail && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={clearSelectedThumbnail}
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
                                            Klik untuk upload thumbnail
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Rasio 16:9 • Maks. 2MB
                                        </p>
                                    </div>
                                </button>
                            )}

                            {errors.thumbnail && (
                                <p className="text-xs font-medium text-destructive">
                                    {errors.thumbnail}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    )
}
