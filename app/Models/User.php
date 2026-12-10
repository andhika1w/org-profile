<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    public const DIVISIONS = [
        'BPH' => 'BPH (Badan Pengurus Harian)',
        'Publika' => 'Publika (Publikasi & Dokumentasi)',
        'HRP' => 'HRP (Human Resource & People)',
        'Fundraising' => 'Fundraising (Galang Dana & Sponsorship)',
        'RITEK' => 'RITEK (Riset & Teknologi)',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'usertype',
        'division',
    ];

    public function isSuperAdmin(): bool
    {
        return $this->usertype === 'super-admin';
    }

    public function isAdminHrp(): bool
    {
        return $this->usertype === 'admin-HRP';
    }

    public function isAdminFundraising(): bool
    {
        return $this->usertype === 'admin-fundraising';
    }

    public function isAdminPublika(): bool
    {
        return $this->usertype === 'admin-publika';
    }

    public function isMember(): bool
    {
        return $this->usertype === 'member';
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }
}
