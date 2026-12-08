import { Head } from '@inertiajs/react'
import EventForm from '@/components/event-form'
import AppLayout from '@/layouts/app-layout'
import type { Event } from '@/types/event'

interface Props {
    event: Event
}

export default function Edit({ event }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin Dashboard', href: '/admin-publika/dashboard' },
                { title: 'Event Organisasi', href: '/admin-publika/event' },
                { title: 'Edit Event', href: `/admin-publika/event/${event.id}/edit` },
            ]}
        >
            <Head title={`Edit Event - ${event.name}`} />
            <div className="p-4 sm:p-6">
                <EventForm
                    event={event}
                    url={`/admin-publika/event/${event.id}`}
                    method="put"
                />
            </div>
        </AppLayout>
    )
}
