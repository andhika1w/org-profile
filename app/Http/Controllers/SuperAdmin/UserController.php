<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        $users = User::latest()->get(['id', 'name', 'email', 'usertype', 'division', 'created_at']);

        return Inertia::render('super-admin/users/index', [
            'users' => $users,
            'divisions' => User::DIVISIONS,
        ]);
    }

    public function create()
    {
        return Inertia::render('super-admin/users/create', [
            'divisions' => User::DIVISIONS,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'usertype' => ['required', 'string', Rule::in(['super-admin', 'admin-publika', 'admin-HRP', 'admin-fundraising', 'member'])],
            'division' => ['nullable', 'string', Rule::in(array_keys(User::DIVISIONS))],
        ]);

        User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
            'usertype' => $validated['usertype'],
            'division' => $validated['division'] ?? null,
        ]);

        return redirect()
            ->route('super-admin.users.index')
            ->with('success', 'Akun berhasil ditambahkan.');
    }

    public function edit(User $user)
    {
        return Inertia::render('super-admin/users/edit', [
            'user' => $user->only(['id', 'name', 'email', 'usertype', 'division']),
            'divisions' => User::DIVISIONS,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8|confirmed',
            'usertype' => ['required', 'string', Rule::in(['super-admin', 'admin-publika', 'admin-HRP', 'admin-fundraising', 'member'])],
            'division' => ['nullable', 'string', Rule::in(array_keys(User::DIVISIONS))],
        ]);

        $data = [
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'usertype' => $validated['usertype'],
            'division' => $validated['division'] ?? null,
        ];

        if (! empty($validated['password'])) {
            $data['password'] = Hash::make($validated['password']);
        }

        $user->update($data);

        return redirect()
            ->route('super-admin.users.index')
            ->with('success', 'Data akun berhasil diperbarui.');
    }

    public function destroy(User $user)
    {
        // Prevent deleting oneself
        if (Auth::id() === $user->id) {
            return back()->withErrors(['message' => 'Anda tidak dapat menghapus akun Anda sendiri.']);
        }

        $user->delete();

        return back()->with('success', 'Akun berhasil dihapus.');
    }
}
