<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')
            ->where('usertype', 'admin-psdm')
            ->update(['usertype' => 'admin-HRP']);
    }

    public function down(): void
    {
        DB::table('users')
            ->where('usertype', 'admin-HRP')
            ->update(['usertype' => 'admin-psdm']);
    }
};
