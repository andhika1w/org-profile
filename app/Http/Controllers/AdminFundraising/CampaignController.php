<?php

namespace App\Http\Controllers\AdminFundraising;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\FundraisingCampaign;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CampaignController extends Controller
{
    public function index(Request $request)
    {
        $campaigns = FundraisingCampaign::query()
            ->when($request->search, function ($query, $search) {
                $query->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            })
            ->when($request->status && $request->status !== 'all', function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->withCount(['donations as verified_donations_count' => fn ($q) => $q->where('status', 'verified')])
            ->withSum(['donations as collected_amount' => fn ($q) => $q->where('status', 'verified')], 'amount')
            ->latest()
            ->get()
            ->map(function (FundraisingCampaign $campaign) {
                return [
                    'id' => $campaign->id,
                    'title' => $campaign->title,
                    'slug' => $campaign->slug,
                    'description' => $campaign->description,
                    'target_amount' => (int) $campaign->target_amount,
                    'collected_amount' => (int) ($campaign->collected_amount ?? 0),
                    'verified_donations_count' => (int) ($campaign->verified_donations_count ?? 0),
                    'start_date' => $campaign->start_date?->format('Y-m-d'),
                    'end_date' => $campaign->end_date?->format('Y-m-d'),
                    'status' => $campaign->status,
                ];
            });

        return Inertia::render('admin-fundraising/campaigns/index', [
            'campaigns' => $campaigns,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? 'all',
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('admin-fundraising/campaigns/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_amount' => 'required|integer|min:1000',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => ['required', Rule::in(['active', 'completed', 'closed'])],
        ]);

        $baseSlug = Str::slug($validated['title']);
        $slug = $baseSlug;
        $counter = 1;
        while (FundraisingCampaign::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        FundraisingCampaign::create([
            ...$validated,
            'slug' => $slug,
        ]);

        return redirect()
            ->route('admin-fundraising.campaigns.index')
            ->with('success', 'Kampanye donasi berhasil dibuat.');
    }

    public function edit(FundraisingCampaign $campaign)
    {
        return Inertia::render('admin-fundraising/campaigns/edit', [
            'campaign' => [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'description' => $campaign->description ?? '',
                'target_amount' => (int) $campaign->target_amount,
                'start_date' => $campaign->start_date?->format('Y-m-d') ?? '',
                'end_date' => $campaign->end_date?->format('Y-m-d') ?? '',
                'status' => $campaign->status,
            ],
        ]);
    }

    public function update(Request $request, FundraisingCampaign $campaign)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_amount' => 'required|integer|min:1000',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => ['required', Rule::in(['active', 'completed', 'closed'])],
        ]);

        $campaign->update($validated);

        return redirect()
            ->route('admin-fundraising.campaigns.index')
            ->with('success', 'Kampanye donasi berhasil diperbarui.');
    }

    public function destroy(FundraisingCampaign $campaign)
    {
        $campaign->delete();

        return back()->with('success', 'Kampanye donasi berhasil dihapus.');
    }

    public function donations(FundraisingCampaign $campaign)
    {
        $collectedAmount = (int) $campaign->donations()->where('status', 'verified')->sum('amount');
        $pendingAmount = (int) $campaign->donations()->where('status', 'pending')->sum('amount');

        $donations = $campaign->donations()
            ->latest('donated_at')
            ->latest('id')
            ->get([
                'id',
                'donor_name',
                'donor_email',
                'donor_phone',
                'amount',
                'payment_method',
                'status',
                'donated_at',
                'notes',
            ]);

        return Inertia::render('admin-fundraising/campaigns/donations', [
            'campaign' => [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'description' => $campaign->description,
                'target_amount' => (int) $campaign->target_amount,
                'collected_amount' => $collectedAmount,
                'pending_amount' => $pendingAmount,
                'status' => $campaign->status,
                'start_date' => $campaign->start_date?->format('Y-m-d'),
                'end_date' => $campaign->end_date?->format('Y-m-d'),
            ],
            'donations' => $donations,
        ]);
    }

    public function storeDonation(Request $request, FundraisingCampaign $campaign)
    {
        $validated = $request->validate([
            'donor_name' => 'required|string|max:255',
            'donor_email' => 'nullable|email|max:255',
            'donor_phone' => 'nullable|string|max:30',
            'amount' => 'required|integer|min:1000',
            'payment_method' => ['required', 'string', Rule::in(['transfer', 'qris', 'cash', 'ewallet'])],
            'status' => ['required', Rule::in(['pending', 'verified', 'rejected'])],
            'donated_at' => 'required|date',
            'notes' => 'nullable|string|max:500',
        ]);

        $campaign->donations()->create($validated);

        return back()->with('success', 'Donasi berhasil dicatat.');
    }

    public function updateDonationStatus(Request $request, Donation $donation)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'verified', 'rejected'])],
        ]);

        $donation->update(['status' => $validated['status']]);

        return back()->with('success', 'Status donasi berhasil diperbarui.');
    }

    public function destroyDonation(Donation $donation)
    {
        $donation->delete();

        return back()->with('success', 'Catatan donasi berhasil dihapus.');
    }
}
