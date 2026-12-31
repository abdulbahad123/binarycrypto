<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

class EnquiryController extends Controller
{
    private function ensureTable(): void
    {
        if (!Schema::hasTable('enquiries')) {
            Schema::create('enquiries', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('email');
                $table->string('phone')->nullable();
                $table->string('company')->nullable();
                $table->text('message');
                $table->string('source', 40)->default('popup');
                $table->string('status', 20)->default('new');
                $table->string('ip_address', 64)->nullable();
                $table->timestamps();
            });
        }
    }

    private function parentAdminEmail(): string
    {
        return (string) env('PARENT_ADMIN_EMAIL', 'parentadmin@nooryak.com');
    }

    private function parentAdminPassword(): string
    {
        return (string) env('PARENT_ADMIN_PASSWORD', 'ParentAdmin@2026');
    }

    private function makeToken(string $email): string
    {
        $payload = base64_encode(json_encode([
            'email' => $email,
            'role' => 'parent_admin',
            'exp' => time() + (60 * 60 * 24 * 7),
        ]));
        $sig = hash_hmac('sha256', $payload, (string) config('app.key'));
        return $payload . '.' . $sig;
    }

    private function verifyParentAdmin(Request $request): bool
    {
        $auth = (string) $request->header('X-Parent-Admin-Token', '');
        if (!$auth) {
            $bearer = (string) $request->bearerToken();
            $auth = $bearer;
        }
        if (!$auth || !str_contains($auth, '.')) {
            return false;
        }
        [$payload, $sig] = explode('.', $auth, 2);
        $expected = hash_hmac('sha256', $payload, (string) config('app.key'));
        if (!hash_equals($expected, $sig)) {
            return false;
        }
        $data = json_decode((string) base64_decode($payload), true);
        if (!is_array($data)) {
            return false;
        }
        if (($data['role'] ?? '') !== 'parent_admin' || ($data['exp'] ?? 0) < time()) {
            return false;
        }
        return ($data['email'] ?? '') === $this->parentAdminEmail();
    }

    public function store(Request $request)
    {
        $this->ensureTable();

        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:150',
            'phone' => 'nullable|string|max:40',
            'company' => 'nullable|string|max:120',
            'message' => 'required|string|max:2000',
            'source' => 'nullable|string|max:40',
        ]);

        $enquiry = Enquiry::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'company' => $validated['company'] ?? null,
            'message' => $validated['message'],
            'source' => $validated['source'] ?? 'popup',
            'status' => 'new',
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Thank you! Your enquiry has been submitted successfully. Our team will contact you shortly.',
            'enquiry' => $enquiry,
        ], 201)
            ->header('Access-Control-Allow-Origin', '*')
            ->header('Access-Control-Allow-Methods', 'POST, OPTIONS')
            ->header('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization');
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (
            strtolower($validated['email']) !== strtolower($this->parentAdminEmail()) ||
            !hash_equals($this->parentAdminPassword(), $validated['password'])
        ) {
            return response()->json(['message' => 'Invalid Parent Admin credentials.'], 401);
        }

        return response()->json([
            'token' => $this->makeToken($this->parentAdminEmail()),
            'admin' => [
                'name' => 'Parent Admin',
                'email' => $this->parentAdminEmail(),
                'role' => 'parent_admin',
            ],
        ]);
    }

    public function index(Request $request)
    {
        if (!$this->verifyParentAdmin($request)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $this->ensureTable();

        $enquiries = Enquiry::orderByDesc('created_at')->get();
        return response()->json([
            'enquiries' => $enquiries,
            'stats' => [
                'total' => $enquiries->count(),
                'new' => $enquiries->where('status', 'new')->count(),
                'contacted' => $enquiries->where('status', 'contacted')->count(),
                'closed' => $enquiries->where('status', 'closed')->count(),
            ],
        ]);
    }

    public function updateStatus(Request $request, int $id)
    {
        if (!$this->verifyParentAdmin($request)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $this->ensureTable();

        $validated = $request->validate([
            'status' => 'required|in:new,contacted,closed',
        ]);

        $enquiry = Enquiry::findOrFail($id);
        $enquiry->status = $validated['status'];
        $enquiry->save();

        return response()->json(['enquiry' => $enquiry]);
    }

    public function destroy(Request $request, int $id)
    {
        if (!$this->verifyParentAdmin($request)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $this->ensureTable();

        Enquiry::findOrFail($id)->delete();
        return response()->json(['message' => 'Enquiry deleted.']);
    }
}
