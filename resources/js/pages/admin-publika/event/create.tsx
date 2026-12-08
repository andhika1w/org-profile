import { Head } from '@inertiajs/react'
import EventForm from '@/components/event-form'
import AppLayout from '@/layouts/app-layout'

export default function Create() {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin Dashboard', href: '/admin-publika/dashboard' },
                { title: 'Event Organisasi', href: '/admin-publika/event' },
                { title: 'Buat Event', href: '/admin-publika/event/create' },
            ]}
        >
            <Head title="Buat Event Baru" />

            <div className="p-4 sm:p-6">
                <EventForm
                    url="/admin-publika/event"
                    method="post"
                />
            </div>
        </AppLayout>
    )
}
