<?php

namespace App\Http\Controllers\AdminFundraising;

use App\Http\Controllers\Controller;
use App\Models\Sponsor;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class SponsorController extends Controller
{
    public function index(Request $request)
    {
        $sponsors = Sponsor::query()
            ->when($request->search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%")
                    ->orWhere('event_name', 'like', "%{$search}%");
            })
            ->when($request->status && $request->status !== 'all', function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->latest()
            ->get();

        $summary = [
            'total_sponsors' => Sponsor::count(),
            'paid_amount' => (int) Sponsor::where('status', 'paid')->sum('amount'),
            'confirmed_amount' => (int) Sponsor::whereIn('status', ['confirmed', 'paid'])->sum('amount'),
            'in_pipeline' => Sponsor::whereIn('status', ['prospect', 'proposal_sent', 'negotiation'])->count(),
        ];

        return Inertia::render('admin-fundraising/sponsors/index', [
            'sponsors' => $sponsors,
            'summary' => $summary,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? 'all',
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('admin-fundraising/sponsors/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',
            'tier' => ['required', Rule::in(['platinum', 'gold', 'silver', 'bronze', 'media_partner'])],
            'amount' => 'required|integer|min:0',
            'status' => ['required', Rule::in(['prospect', 'proposal_sent', 'negotiation', 'confirmed', 'paid', 'declined'])],
            'event_name' => 'nullable|string|max:255',
            'signed_at' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        Sponsor::create($validated);

        return redirect()
            ->route('admin-fundraising.sponsors.index')
            ->with('success', 'Data sponsor / mitra berhasil ditambahkan.');
    }

    public function edit(Sponsor $sponsor)
    {
        return Inertia::render('admin-fundraising/sponsors/edit', [
            'sponsor' => [
                'id' => $sponsor->id,
                'name' => $sponsor->name,
                'company' => $sponsor->company ?? '',
                'contact_person' => $sponsor->contact_person ?? '',
                'email' => $sponsor->email ?? '',
                'phone' => $sponsor->phone ?? '',
                'tier' => $sponsor->tier,
                'amount' => (int) $sponsor->amount,
                'status' => $sponsor->status,
                'event_name' => $sponsor->event_name ?? '',
                'signed_at' => $sponsor->signed_at?->format('Y-m-d') ?? '',
                'notes' => $sponsor->notes ?? '',
            ],
        ]);
    }

    public function update(Request $request, Sponsor $sponsor)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',
            'tier' => ['required', Rule::in(['platinum', 'gold', 'silver', 'bronze', 'media_partner'])],
            'amount' => 'required|integer|min:0',
            'status' => ['required', Rule::in(['prospect', 'proposal_sent', 'negotiation', 'confirmed', 'paid', 'declined'])],
            'event_name' => 'nullable|string|max:255',
            'signed_at' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $sponsor->update($validated);

        return redirect()
            ->route('admin-fundraising.sponsors.index')
            ->with('success', 'Data sponsor / mitra berhasil diperbarui.');
    }

    public function destroy(Sponsor $sponsor)
    {
        $sponsor->delete();

        return back()->with('success', 'Data sponsor / mitra berhasil dihapus.');
    }
}
