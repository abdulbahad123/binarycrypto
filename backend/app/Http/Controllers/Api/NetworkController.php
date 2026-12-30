<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class NetworkController extends Controller
{
    private function computeSubtreeBusiness(int $rootId): float
    {
        $total = 0.0;
        $queue = [$rootId];
        $visited = [$rootId => true];
        $depth = 0;

        while (!empty($queue) && $depth < 12) {
            $users = User::whereIn('id', $queue)->get(['id', 'package_value']);
            foreach ($users as $u) {
                $total += (float) $u->package_value;
            }
            $children = User::whereIn('sponsor_id', $queue)->pluck('id')->all();
            $queue = [];
            foreach ($children as $cid) {
                if (!isset($visited[$cid])) {
                    $visited[$cid] = true;
                    $queue[] = $cid;
                }
            }
            $depth++;
        }

        return round($total, 2);
    }

    public function directUsers(Request $request)
    {
        $query = User::where('sponsor_id', $request->user()->id)
            ->with('sponsor:id,uid,username');

        if ($request->filled('status') && $request->status !== 'All') {
            $query->where('status', $request->status);
        }
        if ($request->filled('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->filled('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $members = $query->orderByDesc('created_at')->get()->map(function ($m) {
            $m->team_business = $this->computeSubtreeBusiness($m->id) - (float) $m->package_value;
            return $m;
        });

        return response()->json(['members' => $members]);
    }

    public function teamUsers(Request $request)
    {
        $user = $request->user();
        $maxLevel = 10;
        $results = [];
        $queue = [$user->id];
        $visited = [$user->id => true];

        for ($level = 1; $level <= $maxLevel; $level++) {
            if (empty($queue)) {
                break;
            }
            $children = User::whereIn('sponsor_id', $queue)
                ->with('sponsor:id,uid,username')
                ->get();

            $nextQueue = [];
            foreach ($children as $child) {
                if (!isset($visited[$child->id])) {
                    $visited[$child->id] = true;
                    $nextQueue[] = $child->id;
                    $child->level = $level;
                    $child->team_business = $this->computeSubtreeBusiness($child->id) - (float) $child->package_value;
                    $results[] = $child;
                }
            }
            $queue = $nextQueue;
        }

        $collection = collect($results);

        if ($request->filled('status') && $request->status !== 'All') {
            $collection = $collection->where('status', $request->status);
        }
        if ($request->filled('level') && $request->level !== 'All') {
            $collection = $collection->where('level', (int) $request->level);
        }
        if ($request->filled('from_date')) {
            $collection = $collection->filter(fn ($u) => $u->created_at >= $request->from_date);
        }
        if ($request->filled('to_date')) {
            $collection = $collection->filter(fn ($u) => $u->created_at <= $request->to_date . ' 23:59:59');
        }

        return response()->json(['members' => $collection->values()]);
    }

    public static function defaultRanks(): array
    {
        return [
            ['name' => 'Rank 1',  'pairs' => 25,     'reward_amount' => 5000],
            ['name' => 'Rank 2',  'pairs' => 50,     'reward_amount' => 10000],
            ['name' => 'Rank 3',  'pairs' => 120,    'reward_amount' => 24000],
            ['name' => 'Rank 4',  'pairs' => 200,    'reward_amount' => 40000],
            ['name' => 'Rank 5',  'pairs' => 500,    'reward_amount' => 100000],
            ['name' => 'Rank 6',  'pairs' => 1250,   'reward_amount' => 250000],
            ['name' => 'Rank 7',  'pairs' => 2000,   'reward_amount' => 400000],
            ['name' => 'Rank 8',  'pairs' => 4000,   'reward_amount' => 800000],
            ['name' => 'Rank 9',  'pairs' => 9000,   'reward_amount' => 1800000],
            ['name' => 'Rank 10', 'pairs' => 15000,  'reward_amount' => 3000000],
            ['name' => 'Rank 11', 'pairs' => 25000,  'reward_amount' => 5000000],
            ['name' => 'Rank 12', 'pairs' => 40000,  'reward_amount' => 8000000],
            ['name' => 'Rank 13', 'pairs' => 80000,  'reward_amount' => 16000000],
            ['name' => 'Rank 14', 'pairs' => 150000, 'reward_amount' => 30000000],
            ['name' => 'Rank 15', 'pairs' => 300000, 'reward_amount' => 60000000],
            ['name' => 'Rank 16', 'pairs' => 700000, 'reward_amount' => 140000000],
        ];
    }

    public static function defaultEvents(): array
    {
        return [
            [
                'id' => 1,
                'title' => 'Global Binary Crypto Summit 2026',
                'date' => 'Jan 18, 2027',
                'location' => 'Dubai Marina Convention Center',
                'category' => 'Summit',
                'summary' => 'Meet top leaders, learn binary leg balancing strategies, and unlock exclusive Crown Rank bonuses.',
            ],
            [
                'id' => 2,
                'title' => 'Instant USDT (BEP20) Settlement Upgrade',
                'date' => 'Dec 28, 2026',
                'location' => 'Platform Update',
                'category' => 'Release',
                'summary' => 'Automated binary matching and sponsor matching payouts now settle in real time to your Main Wallet.',
            ],
            [
                'id' => 3,
                'title' => 'Q1 Leadership & Matching Bonus Booster',
                'date' => 'Jan 05, 2027',
                'location' => 'Online Webinar',
                'category' => 'Webinar',
                'summary' => 'Qualify with 25 active Left/Right pairs to earn an extra 5% Sponsor Matching reward.',
            ],
        ];
    }

    public function rankAchievement(Request $request)
    {
        $user = $request->user();
        $leftMembers = $this->collectBinaryLeg($user->id, 'left');
        $rightMembers = $this->collectBinaryLeg($user->id, 'right');

        $leftUsers = count($leftMembers);
        $rightUsers = count($rightMembers);
        $totalPairs = min($leftUsers, $rightUsers);
        $availablePairs = $totalPairs;

        $savedRanks = json_decode((string) \App\Models\SystemSetting::getValue('rank_rewards_config', ''), true);
        $rankDefs = (is_array($savedRanks) && count($savedRanks) > 0) ? $savedRanks : self::defaultRanks();

        $nextAssigned = false;
        $evaluated = collect($rankDefs)->map(function ($r) use ($totalPairs, &$nextAssigned, $user) {
            $pairsReq = max(1, (int) ($r['pairs'] ?? 1));
            $rewardAmt = (float) ($r['reward_amount'] ?? 0);
            $rankName = (string) ($r['name'] ?? '');
            $achieved = $totalPairs >= $pairsReq;
            $isNext = !$achieved && !$nextAssigned;
            if ($isNext) {
                $nextAssigned = true;
            }
            $progress = $achieved ? 100 : min(99, (int) round(($totalPairs / $pairsReq) * 100));

            if ($achieved && $user->status === 'Active' && $rewardAmt > 0) {
                $alreadyRewarded = \App\Models\IncomeLog::where('user_id', $user->id)
                    ->where('type', 'reward')
                    ->where('remark', 'like', "%{$rankName} Royalty Reward%")
                    ->exists();
                if (!$alreadyRewarded) {
                    \Illuminate\Support\Facades\DB::transaction(function () use ($user, $rewardAmt, $rankName, $pairsReq) {
                        $locked = User::where('id', $user->id)->lockForUpdate()->first();
                        if ($locked) {
                            $locked->increment('reward_income', $rewardAmt);
                            $locked->increment('main_wallet', $rewardAmt);
                            \App\Models\IncomeLog::create([
                                'user_id' => $locked->id,
                                'type' => 'reward',
                                'amount' => $rewardAmt,
                                'remark' => "{$rankName} Royalty Reward ({$pairsReq} pairs achieved)",
                            ]);
                        }
                    });
                }
            }

            return [
                'name' => $rankName,
                'pairs_required' => $pairsReq,
                'reward_amount' => $rewardAmt,
                'progress' => $progress,
                'achieved' => $achieved,
                'is_next' => $isNext,
                'status' => $achieved ? 'Achieved' : ($isNext ? 'Next Target' : 'Locked'),
            ];
        });

        return response()->json([
            'summary' => [
                'left_users' => $leftUsers,
                'right_users' => $rightUsers,
                'total_pairs' => $totalPairs,
                'available_pairs' => $availablePairs,
                'achieved_count' => $evaluated->where('achieved', true)->count(),
                'total_ranks' => count($rankDefs),
            ],
            'ranks' => $evaluated,
        ]);
    }

    public function genealogy(Request $request)
    {
        $root = $request->user();
        $allUsers = User::select('id', 'uid', 'username', 'first_name', 'last_name', 'email', 'status', 'package_value', 'main_wallet', 'sponsor_id')
            ->orderBy('id')
            ->get();

        $bySponsor = $allUsers->groupBy('sponsor_id');
        $visited = [];
        $stats = [
            'total_downlines' => 0,
            'active_count' => 0,
            'inactive_count' => 0,
            'direct_count' => ($bySponsor->get($root->id) ?? collect())->count(),
            'total_business' => 0.0,
            'levels_deep' => 0,
        ];

        $buildTree = function (User $node, int $depth) use (&$buildTree, $bySponsor, &$visited, &$stats) {
            $visited[$node->id] = true;
            if ($depth > 0) {
                $stats['total_downlines']++;
                if (strtolower((string) $node->status) === 'active') {
                    $stats['active_count']++;
                } else {
                    $stats['inactive_count']++;
                }
                $stats['total_business'] += (float) $node->package_value;
                if ($depth > $stats['levels_deep']) {
                    $stats['levels_deep'] = $depth;
                }
            }

            $children = ($depth < 8)
                ? ($bySponsor->get($node->id) ?? collect())->filter(fn ($c) => !isset($visited[$c->id]))->values()
                : collect();

            return [
                'id' => $node->id,
                'uid' => $node->uid,
                'username' => $node->username,
                'name' => trim("{$node->first_name} {$node->last_name}"),
                'status' => $node->status,
                'package_value' => (float) $node->package_value,
                'level' => $depth,
                'direct_count' => ($bySponsor->get($node->id) ?? collect())->count(),
                'children' => $children->map(fn ($c) => $buildTree($c, $depth + 1))->values(),
            ];
        };

        $tree = $buildTree($root, 0);
        $stats['total_business'] = round($stats['total_business'], 2);

        return response()->json(['tree' => $tree, 'stats' => $stats]);
    }

    private function collectBinaryLeg(int $rootId, string $side): array
    {
        $all = User::select('id', 'uid', 'username', 'first_name', 'last_name', 'email', 'status', 'package_value', 'sponsor_id', 'binary_parent_id', 'binary_side', 'created_at')
            ->with('sponsor:id,uid,username')
            ->orderBy('id')
            ->get();

        $byParent = $all->groupBy('binary_parent_id');
        $legRoot = $byParent->get($rootId, collect())->firstWhere('binary_side', $side);
        if (!$legRoot) {
            return [];
        }

        $members = [];
        $queue = [['node' => $legRoot, 'level' => 1]];
        $visited = [$legRoot->id => true];

        while (!empty($queue)) {
            $item = array_shift($queue);
            $node = $item['node'];
            $lvl = $item['level'];
            $node->level = $lvl;
            $members[] = $node;

            foreach ($byParent->get($node->id, collect()) as $child) {
                if (!isset($visited[$child->id])) {
                    $visited[$child->id] = true;
                    $queue[] = ['node' => $child, 'level' => $lvl + 1];
                }
            }
        }

        return $members;
    }

    public function leftTeam(Request $request)
    {
        $members = $this->collectBinaryLeg($request->user()->id, 'left');
        return response()->json(['members' => $members, 'side' => 'left']);
    }

    public function rightTeam(Request $request)
    {
        $members = $this->collectBinaryLeg($request->user()->id, 'right');
        return response()->json(['members' => $members, 'side' => 'right']);
    }

    public function binaryTree(Request $request)
    {
        $root = $request->user();
        $all = User::select('id', 'uid', 'username', 'first_name', 'last_name', 'status', 'package_value', 'left_business', 'right_business', 'binary_parent_id', 'binary_side')
            ->orderBy('id')
            ->get();
        $byParent = $all->groupBy('binary_parent_id');
        $visited = [];
        $stats = [
            'left_count' => count($this->collectBinaryLeg($root->id, 'left')),
            'right_count' => count($this->collectBinaryLeg($root->id, 'right')),
            'total_downlines' => 0,
            'active_count' => 0,
            'total_business' => 0.0,
        ];

        $build = function (User $node, int $depth) use (&$build, $byParent, &$visited, &$stats) {
            $visited[$node->id] = true;
            if ($depth > 0) {
                $stats['total_downlines']++;
                if ($node->status === 'Active') {
                    $stats['active_count']++;
                }
                $stats['total_business'] += (float) $node->package_value;
            }

            $children = ($depth < 7)
                ? $byParent->get($node->id, collect())
                    ->filter(fn ($c) => !isset($visited[$c->id]))
                    ->sortBy(fn ($c) => $c->binary_side === 'left' ? 0 : 1)
                    ->values()
                : collect();

            return [
                'id' => $node->id,
                'uid' => $node->uid,
                'username' => $node->username,
                'name' => trim("{$node->first_name} {$node->last_name}"),
                'status' => $node->status,
                'side' => $node->binary_side,
                'package_value' => (float) $node->package_value,
                'level' => $depth,
                'children' => $children->map(fn ($c) => $build($c, $depth + 1))->values(),
            ];
        };

        $tree = $build($root, 0);
        $stats['total_business'] = round($stats['total_business'], 2);

        return response()->json(['tree' => $tree, 'stats' => $stats]);
    }

    public function events()
    {
        $saved = json_decode((string) \App\Models\SystemSetting::getValue('news_events_config', ''), true);
        $events = (is_array($saved) && count($saved) > 0) ? $saved : self::defaultEvents();

        return response()->json([
            'events' => array_values($events),
        ]);
    }
}
