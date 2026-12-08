<?php

namespace App\Http\Controllers\AdminFundraising;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\FundraisingCampaign;
use App\Models\Sponsor;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $verifiedDonationsTotal = (int) Donation::where('status', 'verified')->sum('amount');
        $paidSponsorsTotal = (int) Sponsor::where('status', 'paid')->sum('amount');
        $confirmedSponsorsTotal = (int) Sponsor::whereIn('status', ['confirmed', 'paid'])->sum('amount');

        $stats = [
            'total_income' => $verifiedDonationsTotal + $paidSponsorsTotal,
            'total_donations' => $verifiedDonationsTotal,
            'total_sponsors_paid' => $paidSponsorsTotal,
            'total_sponsors_committed' => $confirmedSponsorsTotal,
            'active_campaigns' => FundraisingCampaign::where('status', 'active')->count(),
            'total_donors' => Donation::where('status', 'verified')->count(),
            'active_sponsors' => Sponsor::whereIn('status', ['confirmed', 'paid'])->count(),
            'pending_donations' => Donation::where('status', 'pending')->count(),
        ];

        // 6-month income trend (database-agnostic aggregation)
        $startMonth = Carbon::now()->startOfMonth()->subMonths(5);
        $monthlyTrend = [];
        for ($i = 0; $i < 6; $i++) {
            $month = $startMonth->copy()->addMonths($i);
            $key = $month->format('Y-m');
            $monthlyTrend[$key] = [
                'month' => $month->translatedFormat('M Y'),
                'donations' => 0,
                'sponsors' => 0,
                'total' => 0,
            ];
        }

        $recentVerifiedDonations = Donation::where('status', 'verified')
            ->whereDate('donated_at', '>=', $startMonth->toDateString())
            ->get(['amount', 'donated_at']);

        foreach ($recentVerifiedDonations as $donation) {
            $key = Carbon::parse($donation->donated_at)->format('Y-m');
            if (isset($monthlyTrend[$key])) {
                $monthlyTrend[$key]['donations'] += (int) $donation->amount;
                $monthlyTrend[$key]['total'] += (int) $donation->amount;
            }
        }

        $recentPaidSponsors = Sponsor::where('status', 'paid')
            ->get(['amount', 'signed_at', 'updated_at']);

        foreach ($recentPaidSponsors as $sponsor) {
            $date = $sponsor->signed_at ?? $sponsor->updated_at;
            $key = Carbon::parse($date)->format('Y-m');
            if (isset($monthlyTrend[$key])) {
                $monthlyTrend[$key]['sponsors'] += (int) $sponsor->amount;
                $monthlyTrend[$key]['total'] += (int) $sponsor->amount;
            }
        }

        $activeCampaigns = FundraisingCampaign::where('status', 'active')
            ->withCount(['donations as verified_donations_count' => fn ($q) => $q->where('status', 'verified')])
            ->withSum(['donations as collected_amount' => fn ($q) => $q->where('status', 'verified')], 'amount')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function (FundraisingCampaign $campaign) {
                return [
                    'id' => $campaign->id,
                    'title' => $campaign->title,
                    'target_amount' => (int) $campaign->target_amount,
                    'collected_amount' => (int) ($campaign->collected_amount ?? 0),
                    'verified_donations_count' => (int) ($campaign->verified_donations_count ?? 0),
                    'end_date' => $campaign->end_date?->format('Y-m-d'),
                    'status' => $campaign->status,
                ];
            });

        $recentDonations = Donation::with('campaign:id,title')
            ->latest('donated_at')
            ->latest('id')
            ->limit(6)
            ->get(['id', 'fundraising_campaign_id', 'donor_name', 'amount', 'payment_method', 'status', 'donated_at']);

        return Inertia::render('admin-fundraising/dashboard', [
            'stats' => $stats,
            'monthlyTrend' => array_values($monthlyTrend),
            'activeCampaigns' => $activeCampaigns,
            'recentDonations' => $recentDonations,
        ]);
    }
}
