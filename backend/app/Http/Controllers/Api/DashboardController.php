<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CryptoWallet;
use App\Models\IncomeLog;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    private function countBinarySubtree(?User $root): array
    {
        if (!$root) {
            return ['count' => 0, 'active' => 0, 'business' => 0.0];
        }
        $all = User::select('id', 'binary_parent_id', 'status', 'package_value')->get()->groupBy('binary_parent_id');
        $queue = [$root->id];
        $visited = [$root->id => true];
        $count = 1;
        $active = $root->status === 'Active' ? 1 : 0;
        $business = (float) $root->package_value;

        while (!empty($queue)) {
            $next = [];
            foreach ($queue as $pid) {
                foreach ($all->get($pid, collect()) as $child) {
                    if (!isset($visited[$child->id])) {
                        $visited[$child->id] = true;
                        $next[] = $child->id;
                        $count++;
                        if ($child->status === 'Active') {
                            $active++;
                        }
                        $business += (float) $child->package_value;
                    }
                }
            }
            $queue = $next;
        }

        return ['count' => $count, 'active' => $active, 'business' => round($business, 2)];
    }

    public function summary(Request $request)
    {
        $user = $request->user()->load('sponsor:id,uid,username,first_name,last_name');

        $directs = User::where('sponsor_id', $user->id)->get(['id', 'status', 'package_value']);
        $directCount = $directs->count();
        $activeDirectCount = $directs->where('status', 'Active')->count();
        $inactiveDirectCount = $directCount - $activeDirectCount;

        $leftRoot = User::where('binary_parent_id', $user->id)->where('binary_side', 'left')->first();
        $rightRoot = User::where('binary_parent_id', $user->id)->where('binary_side', 'right')->first();
        $leftLeg = $this->countBinarySubtree($leftRoot);
        $rightLeg = $this->countBinarySubtree($rightRoot);

        $today = now()->startOfDay();
        $todayDirect = (float) IncomeLog::where('user_id', $user->id)->where('type', 'direct')->where('created_at', '>=', $today)->sum('amount');
        $todayBinary = (float) IncomeLog::where('user_id', $user->id)->where('type', 'binary')->where('created_at', '>=', $today)->sum('amount');
        $todaySponsorMatching = (float) IncomeLog::where('user_id', $user->id)->where('type', 'direct_binary')->where('created_at', '>=', $today)->sum('amount');
        $todayReward = (float) IncomeLog::where('user_id', $user->id)->where('type', 'reward')->where('created_at', '>=', $today)->sum('amount');

        $directIncome = (float) $user->direct_income;
        $binaryIncome = (float) $user->binary_income;
        $sponsorMatchingIncome = (float) $user->sponsor_matching_income;
        $rewardIncome = (float) $user->reward_income;
        $totalRevenue = round($directIncome + $binaryIncome + $sponsorMatchingIncome + $rewardIncome, 2);

        $recentEarnings = IncomeLog::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(25)
            ->get();

        $connectedWallet = CryptoWallet::where('user_id', $user->id)
            ->where('is_connected', true)
            ->first();

        $announcement = (string) SystemSetting::getValue(
            'announcement',
            "Welcome to Nooryak Network: We don't just build apps, we lift your business to the next level. High-performance crypto & MLM solutions for a digital world."
        );
        $announcement = str_replace('Level4 Solutions', 'Nooryak Network', $announcement);

        return response()->json([
            'user' => $user,
            'announcement' => $announcement,
            'income_analytics' => [
                'total_revenue' => $totalRevenue,
                'direct_income' => $directIncome,
                'today_direct' => $todayDirect,
                'binary_income' => $binaryIncome,
                'today_binary' => $todayBinary,
                'sponsor_matching_income' => $sponsorMatchingIncome,
                'today_sponsor_matching' => $todaySponsorMatching,
                'reward_income' => $rewardIncome,
                'today_reward' => $todayReward,
            ],
            'wallets' => [
                'main_wallet' => (float) $user->main_wallet,
                'fund_wallet' => (float) $user->fund_wallet,
            ],
            'team_stats' => [
                'total_directs' => $directCount,
                'active_directs' => $activeDirectCount,
                'inactive_directs' => $inactiveDirectCount,
                'left_team' => $leftLeg['count'],
                'right_team' => $rightLeg['count'],
                'left_business' => $leftLeg['business'],
                'right_business' => $rightLeg['business'],
            ],
            'recent_earnings' => $recentEarnings,
            'connected_wallet' => $connectedWallet,
        ]);
    }
}
