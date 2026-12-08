export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount || 0)
}

export function formatShortRupiah(amount: number): string {
    if (amount >= 1_000_000_000) {
        return `Rp${(amount / 1_000_000_000).toFixed(1)}M`
    }
    if (amount >= 1_000_000) {
        return `Rp${(amount / 1_000_000).toFixed(1)}jt`
    }
    if (amount >= 1_000) {
        return `Rp${Math.round(amount / 1_000)}rb`
    }
    return `Rp${amount}`
}

export function calcProgress(collected: number, target: number): number {
    if (!target || target <= 0) return 0
    return Math.min(100, Math.round((collected / target) * 100))
}

export const CAMPAIGN_STATUS_MAP: Record<
    string,
    { label: string; className: string }
> = {
    active: {
        label: 'Aktif',
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300',
    },
    completed: {
        label: 'Tercapai',
        className:
            'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300',
    },
    closed: {
        label: 'Ditutup',
        className: 'border-border bg-muted text-muted-foreground',
    },
}

export const DONATION_STATUS_MAP: Record<
    string,
    { label: string; className: string }
> = {
    verified: {
        label: 'Terverifikasi',
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300',
    },
    pending: {
        label: 'Pending',
        className:
            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300',
    },
    rejected: {
        label: 'Ditolak',
        className:
            'border-red-200 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300',
    },
}

export const SPONSOR_STATUS_MAP: Record<
    string,
    { label: string; className: string }
> = {
    prospect: {
        label: 'Prospek',
        className: 'border-border bg-muted text-muted-foreground',
    },
    proposal_sent: {
        label: 'Proposal Terkirim',
        className:
            'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-300',
    },
    negotiation: {
        label: 'Negosiasi',
        className:
            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300',
    },
    confirmed: {
        label: 'Confirmed',
        className:
            'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-300',
    },
    paid: {
        label: 'Lunas (Paid)',
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300',
    },
    declined: {
        label: 'Ditolak',
        className:
            'border-red-200 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300',
    },
}

export const SPONSOR_TIER_MAP: Record<
    string,
    { label: string; className: string }
> = {
    platinum: {
        label: 'Platinum',
        className:
            'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800/60 dark:bg-purple-950/50 dark:text-purple-300',
    },
    gold: {
        label: 'Gold',
        className:
            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300',
    },
    silver: {
        label: 'Silver',
        className: 'border-border bg-secondary text-secondary-foreground',
    },
    bronze: {
        label: 'Bronze',
        className:
            'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800/60 dark:bg-orange-950/50 dark:text-orange-300',
    },
    media_partner: {
        label: 'Media Partner',
        className:
            'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800/60 dark:bg-cyan-950/50 dark:text-cyan-300',
    },
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
    transfer: 'Transfer Bank',
    qris: 'QRIS',
    ewallet: 'E-Wallet',
    cash: 'Tunai',
}
