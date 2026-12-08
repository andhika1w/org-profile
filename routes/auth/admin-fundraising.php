<?php

use App\Http\Controllers\AdminFundraising\CampaignController;
use App\Http\Controllers\AdminFundraising\DashboardController;
use App\Http\Controllers\AdminFundraising\ReportController;
use App\Http\Controllers\AdminFundraising\SponsorController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'redirect.usertype', 'admin-fundraising'])
    ->prefix('admin-fundraising')
    ->name('admin-fundraising.')
    ->group(function (): void {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Kampanye Donasi & Donatur
        Route::resource('/campaigns', CampaignController::class)->except(['show']);
        Route::get('/campaigns/{campaign}/donations', [CampaignController::class, 'donations'])
            ->name('campaigns.donations');
        Route::post('/campaigns/{campaign}/donations', [CampaignController::class, 'storeDonation'])
            ->name('campaigns.donations.store');
        Route::patch('/donations/{donation}/status', [CampaignController::class, 'updateDonationStatus'])
            ->name('donations.status');
        Route::delete('/donations/{donation}', [CampaignController::class, 'destroyDonation'])
            ->name('donations.destroy');

        // Sponsorship & Mitra
        Route::resource('/sponsors', SponsorController::class)->except(['show']);

        // Laporan & Export CSV
        Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/reports/export', [ReportController::class, 'export'])->name('reports.export');
    });
