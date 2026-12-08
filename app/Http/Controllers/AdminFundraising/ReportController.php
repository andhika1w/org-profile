<?php

namespace App\Http\Controllers\AdminFundraising;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\FundraisingCampaign;
use App\Models\Sponsor;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use League\Csv\Writer;
use SplTempFileObject;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $year = (int) ($request->integer('year') ?: Carbon::now()->year);

        $donations = Donation::with('campaign:id,title')
            ->where('status', 'verified')
            ->whereYear('donated_at', $year)
            ->orderByDesc('donated_at')
            ->get();

        $paidSponsors = Sponsor::where('status', 'paid')
            ->get()
            ->filter(function (Sponsor $sponsor) use ($year) {
                $date = $sponsor->signed_at ?? $sponsor->updated_at;

                return Carbon::parse($date)->year === $year;
            })
            ->values();

        // Build 12-month breakdown
        $monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $monthlyBreakdown = [];
        for ($m = 1; $m <= 12; $m++) {
            $monthlyBreakdown[$m] = [
                'month' => $monthNames[$m - 1],
                'donations' => 0,
                'sponsors' => 0,
                'total' => 0,
            ];
        }

        foreach ($donations as $donation) {
            $monthIndex = Carbon::parse($donation->donated_at)->month;
            $monthlyBreakdown[$monthIndex]['donations'] += (int) $donation->amount;
            $monthlyBreakdown[$monthIndex]['total'] += (int) $donation->amount;
        }

        foreach ($paidSponsors as $sponsor) {
            $date = $sponsor->signed_at ?? $sponsor->updated_at;
            $monthIndex = Carbon::parse($date)->month;
            $monthlyBreakdown[$monthIndex]['sponsors'] += (int) $sponsor->amount;
            $monthlyBreakdown[$monthIndex]['total'] += (int) $sponsor->amount;
        }

        $totalDonations = (int) $donations->sum('amount');
        $totalSponsors = (int) $paidSponsors->sum('amount');

        $campaignSummary = FundraisingCampaign::withCount([
            'donations as donations_count' => fn ($q) => $q->where('status', 'verified')->whereYear('donated_at', $year),
        ])
            ->withSum([
                'donations as collected_amount' => fn ($q) => $q->where('status', 'verified')->whereYear('donated_at', $year),
            ], 'amount')
            ->latest()
            ->get()
            ->map(fn (FundraisingCampaign $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'status' => $c->status,
                'target_amount' => (int) $c->target_amount,
                'collected_amount' => (int) ($c->collected_amount ?? 0),
                'donations_count' => (int) ($c->donations_count ?? 0),
            ]);

        $availableYears = collect([Carbon::now()->year, Carbon::now()->year - 1, $year])
            ->merge($donations->map(fn ($d) => Carbon::parse($d->donated_at)->year))
            ->unique()
            ->sortDesc()
            ->values();

        return Inertia::render('admin-fundraising/reports/index', [
            'year' => $year,
            'availableYears' => $availableYears,
            'summary' => [
                'total_income' => $totalDonations + $totalSponsors,
                'total_donations' => $totalDonations,
                'donations_count' => $donations->count(),
                'total_sponsors' => $totalSponsors,
                'sponsors_count' => $paidSponsors->count(),
            ],
            'monthlyBreakdown' => array_values($monthlyBreakdown),
            'campaignSummary' => $campaignSummary,
            'paidSponsors' => $paidSponsors->map(fn (Sponsor $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'company' => $s->company,
                'tier' => $s->tier,
                'event_name' => $s->event_name,
                'amount' => (int) $s->amount,
                'date' => Carbon::parse($s->signed_at ?? $s->updated_at)->format('Y-m-d'),
            ]),
        ]);
    }

    public function export(Request $request)
    {
        $year = (int) ($request->integer('year') ?: Carbon::now()->year);

        $csv = Writer::createFromFileObject(new SplTempFileObject());
        $csv->insertOne(['Tanggal', 'Sumber', 'Nama Donatur / Sponsor', 'Kampanye / Program', 'Metode / Tier', 'Nominal (Rp)', 'Catatan']);

        $rows = collect();

        Donation::with('campaign:id,title')
            ->where('status', 'verified')
            ->whereYear('donated_at', $year)
            ->get()
            ->each(function (Donation $d) use ($rows) {
                $rows->push([
                    'date' => Carbon::parse($d->donated_at)->format('Y-m-d'),
                    'source' => 'Donasi',
                    'name' => $d->donor_name,
                    'program' => $d->campaign?->title ?? '-',
                    'detail' => strtoupper($d->payment_method),
                    'amount' => (int) $d->amount,
                    'notes' => $d->notes ?? '-',
                ]);
            });

        Sponsor::where('status', 'paid')
            ->get()
            ->each(function (Sponsor $s) use ($rows, $year) {
                $date = Carbon::parse($s->signed_at ?? $s->updated_at);
                if ($date->year !== $year) {
                    return;
                }

                $rows->push([
                    'date' => $date->format('Y-m-d'),
                    'source' => 'Sponsorship',
                    'name' => $s->company ? "{$s->name} ({$s->company})" : $s->name,
                    'program' => $s->event_name ?: 'Sponsorship Umum',
                    'detail' => strtoupper(str_replace('_', ' ', $s->tier)),
                    'amount' => (int) $s->amount,
                    'notes' => $s->notes ?? '-',
                ]);
            });

        foreach ($rows->sortByDesc('date') as $row) {
            $csv->insertOne([
                $row['date'],
                $row['source'],
                $row['name'],
                $row['program'],
                $row['detail'],
                $row['amount'],
                $row['notes'],
            ]);
        }

        $filename = "Laporan-Fundraising-{$year}-" . date('YmdHis') . '.csv';

        return response((string) $csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }
}
