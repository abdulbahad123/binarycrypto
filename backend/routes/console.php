<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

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
})->purpose('Place any users with sponsor_id but missing binary_parent_id into the binary tree');
