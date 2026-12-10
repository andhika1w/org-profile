<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('division', 100)->nullable()->after('usertype');
        });

        // Backfill default divisions for existing coordinator accounts
        DB::table('users')->where('usertype', 'super-admin')->whereNull('division')->update(['division' => 'BPH']);
        DB::table('users')->where('usertype', 'admin-publika')->whereNull('division')->update(['division' => 'Publika']);
        DB::table('users')->where('usertype', 'admin-HRP')->whereNull('division')->update(['division' => 'HRP']);
        DB::table('users')->where('usertype', 'admin-fundraising')->whereNull('division')->update(['division' => 'Fundraising']);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('division');
        });
    }
};
