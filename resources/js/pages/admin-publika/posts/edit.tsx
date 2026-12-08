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

interface Props {
    post: Post
    categories: Category[]
    tags: Tag[]
}

export default function Edit({ post, categories, tags }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin Dashboard', href: '/admin-publika/dashboard' },
                { title: 'Manajemen Post', href: '/admin-publika/posts' },
                { title: 'Edit Artikel', href: `/admin-publika/posts/${post.id}/edit` },
            ]}
        >
            <Head title={`Edit Artikel - ${post.title}`} />
            <div className="p-4 sm:p-6">
                <PostForm
                    post={post}
                    categories={categories}
                    tags={tags}
                    url={`/admin-publika/posts/${post.id}`}
                    method="put"
                />
            </div>
        </AppLayout>
    )
}
