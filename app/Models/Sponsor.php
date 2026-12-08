<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sponsor extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'company',
        'contact_person',
        'email',
        'phone',
        'tier',
        'amount',
        'status',
        'event_name',
        'signed_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'signed_at' => 'date:Y-m-d',
        ];
    }
}
