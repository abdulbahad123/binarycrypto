<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('binary:sync', function () {
    $users = \App\Models\User::whereNotNull('sponsor_id')
        ->whereNull('binary_parent_id')
        ->where('role', '!=', 'admin')
        ->orderBy('id')
        ->get();

    $count = 0;
    foreach ($users as $u) {
        $sponsor = \App\Models\User::find($u->sponsor_id);
        if (!$sponsor) {
            continue;
        }
        $hasLeft = \App\Models\User::where('binary_parent_id', $sponsor->id)->where('binary_side', 'left')->exists();
        $side = $hasLeft ? 'right' : 'left';
        $placement = \App\Http\Controllers\Api\AuthController::placeInBinaryTree($sponsor, $side);
        $u->update($placement);
        $count++;
    }

    $this->info("Placed {$count} unplaced user(s) into the binary tree.");

    // Also sync any achieved Rank Rewards for Active users
    $savedRanks = json_decode((string) \App\Models\SystemSetting::getValue('rank_rewards_config', ''), true);
    $ranks = (is_array($savedRanks) && count($savedRanks) > 0)
        ? $savedRanks
        : \App\Http\Controllers\Api\NetworkController::defaultRanks();

    $rewardCount = 0;
    $activeUsers = \App\Models\User::where('role', '!=', 'admin')->where('status', 'Active')->get();
    foreach ($activeUsers as $u) {
        $req = Illuminate\Http\Request::create('/api/ranks', 'GET');
        $req->setUserResolver(fn () => $u);
        $before = (float) $u->reward_income;
        app(\App\Http\Controllers\Api\NetworkController::class)->rankAchievement($req);
        $u->refresh();
        if ((float) $u->reward_income > $before) {
            $rewardCount++;
        }
    }
    $this->info("Synced rank rewards for {$rewardCount} user(s).");
})->purpose('Place any users with sponsor_id but missing binary_parent_id into the binary tree');

Artisan::command('roi:distribute {--date= : Optional YYYY-MM-DD payout date}', function () {
    $result = \App\Http\Controllers\Api\AdminController::distributeRoiForDate($this->option('date'));
    $this->info($result['message']);
})->purpose('Distribute package-wise daily ROI to all Active investments');

Schedule::command('roi:distribute')->dailyAt('00:00');
