<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sponsors', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('company')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('email')->nullable();
            $table->string('phone', 30)->nullable();
            $table->enum('tier', ['platinum', 'gold', 'silver', 'bronze', 'media_partner'])->default('silver');
            $table->unsignedBigInteger('amount')->default(0);
            $table->enum('status', ['prospect', 'proposal_sent', 'negotiation', 'confirmed', 'paid', 'declined'])->default('prospect');
            $table->string('event_name')->nullable();
            $table->date('signed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sponsors');
    }
};
