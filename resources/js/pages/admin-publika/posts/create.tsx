import { Head } from '@inertiajs/react'
import PostForm from '@/components/post-form'
import AppLayout from '@/layouts/app-layout'

interface Category {
    id: number
    name: string
}

interface Tag {
    id: number
    name: string
}

interface Props {
    categories: Category[]
    tags: Tag[]
}

export default function Create({ categories, tags }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin Dashboard', href: '/admin-publika/dashboard' },
                { title: 'Manajemen Post', href: '/admin-publika/posts' },
                { title: 'Tulis Artikel', href: '/admin-publika/posts/create' },
            ]}
        >
            <Head title="Tulis Artikel Baru" />
            <div className="p-4 sm:p-6">
                <PostForm
                    categories={categories}
                    tags={tags}
                    url="/admin-publika/posts"
                    method="post"
                />
            </div>
        </AppLayout>
    )
}
