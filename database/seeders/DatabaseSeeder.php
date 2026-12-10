<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Ketua Umum HMTI',
            'email' => 'ketua@example.com',
            'usertype' => 'super-admin',
            'division' => 'BPH',
        ]);

        User::factory()->create([
            'name' => 'Admin Publika',
            'email' => 'admin_publikasi@example.com',
            'usertype' => 'admin-publika',
            'division' => 'Publika',
        ]);

        User::factory()->create([
            'name' => 'Admin HRP',
            'email' => 'admin_hrp@example.com',
            'usertype' => 'admin-HRP',
            'division' => 'HRP',
        ]);

        User::factory()->create([
            'name' => 'Admin Fundraising',
            'email' => 'admin_fundraising@example.com',
            'usertype' => 'admin-fundraising',
            'division' => 'Fundraising',
        ]);

        User::factory()->create([
            'name' => 'Regular User',
            'email' => 'user@example.com',
            'usertype' => 'member',
            'division' => 'RITEK',
        ]);
    }
}
