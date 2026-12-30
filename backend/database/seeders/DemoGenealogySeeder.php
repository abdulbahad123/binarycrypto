<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoGenealogySeeder extends Seeder
{
    public function run(): void
    {
        $root = User::where('email', 'user@gmail.com')->first()
            ?? User::where('role', 'user')->orderBy('id')->first();

        if (!$root) {
            $this->command?->warn('Demo user not found.');
            return;
        }

        $passwordHash = Hash::make('User@1234');
        $packages = [500, 1000, 2500, 5000, 10000];
        $created = [];

        // Binary tree BFS queue (each node has max 2 children: left and right)
        $queue = [$root->id];
        $childSides = [$root->id => ['left' => false, 'right' => false]];

        // Mark already-existing binary children
        foreach (User::whereNotNull('binary_parent_id')->get(['id', 'binary_parent_id', 'binary_side']) as $ex) {
            if (!isset($childSides[$ex->binary_parent_id])) {
                $childSides[$ex->binary_parent_id] = ['left' => false, 'right' => false];
            }
            if ($ex->binary_side === 'left') $childSides[$ex->binary_parent_id]['left'] = true;
            if ($ex->binary_side === 'right') $childSides[$ex->binary_parent_id]['right'] = true;
        }

        for ($i = 1; $i <= 63; $i++) {
            while (!empty($queue)) {
                $pid = $queue[0];
                $sides = $childSides[$pid] ?? ['left' => false, 'right' => false];
                if ($sides['left'] && $sides['right']) {
                    array_shift($queue);
                } else {
                    break;
                }
            }

            $parentId = $queue[0] ?? $root->id;
            $sides = $childSides[$parentId] ?? ['left' => false, 'right' => false];
            $side = !$sides['left'] ? 'left' : 'right';
            $childSides[$parentId][$side] = true;

            // First 7 users are direct referrals of $root; others sponsored by upper nodes
            $sponsorId = $i <= 7 ? $root->id : ($created[(int) ceil($i / 2)] ?? $root->id);
            $isActive = ($i % 6 !== 0);
            $pkgVal = $isActive ? $packages[$i % count($packages)] : 0;

            $user = User::updateOrCreate(
                ['email' => "demouser{$i}@gmail.com"],
                [
                    'uid' => (string) (4001000 + $i),
                    'username' => "demouser{$i}",
                    'first_name' => 'Binary',
                    'last_name' => "Member {$i}",
                    'mobile' => '+91 96' . str_pad((string) (10000000 + $i), 8, '0', STR_PAD_LEFT),
                    'password' => $passwordHash,
                    'role' => 'user',
                    'sponsor_id' => $sponsorId,
                    'binary_parent_id' => $parentId,
                    'binary_side' => $side,
                    'status' => $isActive ? 'Active' : 'Inactive',
                    'package_value' => $pkgVal,
                    'main_wallet' => $isActive ? round($pkgVal * 0.12, 2) : 0,
                    'fund_wallet' => $isActive ? 250.00 : 0,
                    'capping_limit' => $pkgVal * 3,
                    'activated_at' => $isActive ? now()->subDays(70 - $i) : null,
                ]
            );

            $created[$i] = $user->id;
            $queue[] = $user->id;
            if (!isset($childSides[$user->id])) {
                $childSides[$user->id] = ['left' => false, 'right' => false];
            }
        }

        $this->command?->info("Seeded 63 binary downline users under {$root->username}.");
    }
}
