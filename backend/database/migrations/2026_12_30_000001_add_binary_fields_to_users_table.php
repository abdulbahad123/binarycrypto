<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'binary_parent_id')) {
                $table->unsignedBigInteger('binary_parent_id')->nullable()->index()->after('sponsor_id');
            }
            if (!Schema::hasColumn('users', 'binary_side')) {
                $table->string('binary_side', 10)->nullable()->index()->after('binary_parent_id');
            }
            if (!Schema::hasColumn('users', 'left_business')) {
                $table->decimal('left_business', 14, 2)->default(0)->after('package_value');
            }
            if (!Schema::hasColumn('users', 'right_business')) {
                $table->decimal('right_business', 14, 2)->default(0)->after('left_business');
            }
            if (!Schema::hasColumn('users', 'binary_income')) {
                $table->decimal('binary_income', 14, 2)->default(0)->after('direct_income');
            }
            if (!Schema::hasColumn('users', 'sponsor_matching_income')) {
                $table->decimal('sponsor_matching_income', 14, 2)->default(0)->after('binary_income');
            }
            if (!Schema::hasColumn('users', 'reward_income')) {
                $table->decimal('reward_income', 14, 2)->default(0)->after('sponsor_matching_income');
            }
            if (!Schema::hasColumn('users', 'bank_name')) {
                $table->string('bank_name', 120)->nullable()->after('wallet_address');
            }
            if (!Schema::hasColumn('users', 'account_holder')) {
                $table->string('account_holder', 120)->nullable()->after('bank_name');
            }
            if (!Schema::hasColumn('users', 'account_number')) {
                $table->string('account_number', 60)->nullable()->after('account_holder');
            }
            if (!Schema::hasColumn('users', 'ifsc_code')) {
                $table->string('ifsc_code', 40)->nullable()->after('account_number');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $cols = [
                'binary_parent_id', 'binary_side', 'left_business', 'right_business',
                'binary_income', 'sponsor_matching_income', 'reward_income',
                'bank_name', 'account_holder', 'account_number', 'ifsc_code',
            ];
            foreach ($cols as $col) {
                if (Schema::hasColumn('users', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
