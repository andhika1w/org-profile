import { Link, usePage } from '@inertiajs/react'
import { Activity, BarChart3, HandCoins, Handshake, LayoutGrid, UserPlus, Users } from 'lucide-react'
import { NavMain } from '@/components/nav-main'
import { NavUser } from '@/components/nav-user'

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar'

import { dashboard } from '@/routes'
import adminFundraising from '@/routes/admin-fundraising'
import adminHrp from '@/routes/admin-HRP'
import adminPublika from '@/routes/admin-publika'
import superAdmin from '@/routes/super-admin'

import type { NavItem, Usertype } from '@/types'
import AppLogo from './app-logo'

const mainNavItems: NavItem[] = [
    // mahasiswa navbar items
    {
        title: 'Dashboard',
        href: dashboard().url,
        icon: LayoutGrid,
        usertype: ['member'],
    },

    // admin navbar items
    {
        title: 'Admin Dashboard',
        href: adminPublika.dashboard().url,
        icon: LayoutGrid,
        usertype: ['admin-publika'],
    },

    {
        title: 'Event Organisasi',
        href: '/admin-publika/event',
        icon: LayoutGrid,
        usertype: ['admin-publika'],
    },

    {
        title: 'Manajemen Blog',
        icon: LayoutGrid,
        usertype: ['admin-publika'],
        items: [
            {
                title: 'Manajemen Post',
                href: '/admin-publika/posts',
                usertype: ['admin-publika'],
            },
            {
                title: 'Manajemen Kategori',
                href: '/admin-publika/categories',
                usertype: ['admin-publika'],
            },
            {
                title: 'Manajemen Tag',
                href: '/admin-publika/tags',
                usertype: ['admin-publika'],
            },
        ],
    },

    // superadmin navbar items
    {
        title: 'Superadmin Dashboard',
        href: superAdmin.dashboard().url,
        icon: LayoutGrid,
        usertype: ['super-admin'],
    },

    {
        title: 'Manajemen Koor',
        href: '/super-admin/users',
        icon: Users,
        usertype: ['super-admin'],
    },

    // HRP navbar items
    {
        title: 'HRP Dashboard',
        href: adminHrp.dashboard().url,
        icon: LayoutGrid,
        usertype: ['admin-HRP'],
    },

    {
        title: 'Manajemen Anggota',
        href: '/admin-HRP/members',
        icon: Activity,
        usertype: ['admin-HRP'],
    },

    {
        title: 'Open Recruitment',
        href: '/admin-HRP/recruitment',
        icon: UserPlus,
        usertype: ['admin-HRP'],
    },

    // Fundraising navbar items
    {
        title: 'Fundraising Dashboard',
        href: adminFundraising.dashboard().url,
        icon: LayoutGrid,
        usertype: ['admin-fundraising'],
    },

    {
        title: 'Kampanye Donasi',
        href: '/admin-fundraising/campaigns',
        icon: HandCoins,
        usertype: ['admin-fundraising'],
    },

    {
        title: 'Sponsorship & Mitra',
        href: '/admin-fundraising/sponsors',
        icon: Handshake,
        usertype: ['admin-fundraising'],
    },

    {
        title: 'Laporan Pemasukan',
        href: '/admin-fundraising/reports',
        icon: BarChart3,
        usertype: ['admin-fundraising'],
    },

]

export function AppSidebar() {
    const { auth } = usePage().props as {
        auth?: {
            user?: {
                usertype?: Usertype
            }
        }
    }

    const usertype: Usertype = auth?.user?.usertype ?? 'member'

    const filteredMainNavItems = mainNavItems.filter(
        item => !item.usertype || item.usertype.includes(usertype)
    )

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard().url} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredMainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    )
}
