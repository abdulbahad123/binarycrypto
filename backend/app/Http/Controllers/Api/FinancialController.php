<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CryptoWallet;
use App\Models\Deposit;
use App\Models\IncomeLog;
use App\Models\Investment;
use App\Models\Package;
use App\Models\SystemSetting;
use App\Models\Transfer;
use App\Models\User;
use App\Models\Withdrawal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FinancialController extends Controller
{
    public function addFundHistory(Request $request)
    {
        $deposits = Deposit::where('user_id', $request->user()->id)
            ->where('type', 'web3_usdt')
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['deposits' => $deposits]);
    }

    public function manualFundDetails()
    {
        return response()->json([
            'usdt_address' => SystemSetting::getValue('company_usdt_address'),
            'btc_address' => SystemSetting::getValue('company_btc_address'),
            'usdt_rate' => (float) SystemSetting::getValue('usdt_rate', '85'),
        ]);
    }

    public function submitManualFundRequest(Request $request)
    {
        $validated = $request->validate([
            'payment_method' => ['required', 'in:USDT,BTC'],
            'payment_type' => ['required', 'string', 'max:50'],
            'amount_inr' => ['required', 'numeric', 'min:10', 'max:1000000'],
            'tx_hash' => ['required', 'string', 'min:6', 'max:140'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:4096'],
        ]);

        $proofPath = null;
        if ($request->hasFile('proof')) {
            $proofPath = $request->file('proof')->store('proofs', 'public');
        }

        $usdtRate = (float) SystemSetting::getValue('usdt_rate', '85');
        $deposit = Deposit::create([
            'user_id' => $request->user()->id,
            'type' => 'manual_request',
            'payment_method' => $validated['payment_method'],
            'payment_type' => $validated['payment_type'],
            'amount_usdt' => round((float) $validated['amount_inr'] / max(1, $usdtRate), 6),
            'amount_inr' => round((float) $validated['amount_inr'], 2),
            'tx_hash' => $validated['tx_hash'],
            'proof_path' => $proofPath,
            'status' => 'Pending',
        ]);

        return response()->json([
            'message' => 'Fund request submitted! Awaiting Admin verification.',
            'deposit' => $deposit,
        ], 201);
    }

    public function manualFundHistory(Request $request)
    {
        $requests = Deposit::where('user_id', $request->user()->id)
            ->where('type', 'manual_request')
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['requests' => $requests]);
    }

    public function transferFund(Request $request)
    {
        $validated = $request->validate([
            'recipient_username' => ['required', 'string', 'max:50'],
            'amount' => ['required', 'numeric', 'min:1', 'max:1000000'],
            'remark' => ['nullable', 'string', 'max:200'],
        ]);

        $amount = round((float) $validated['amount'], 2);

        $transfer = DB::transaction(function () use ($request, $validated, $amount) {
            $sender = User::where('id', $request->user()->id)->lockForUpdate()->first();
            $recipient = User::where('username', $validated['recipient_username'])
                ->orWhere('uid', $validated['recipient_username'])
                ->lockForUpdate()
                ->first();

            if (!$recipient) {
                abort(422, 'Recipient username or UID not found.');
            }
            if ($recipient->id === $sender->id) {
                abort(422, 'Cannot transfer to yourself. Use Fund Convert instead.');
            }
            if ((float) $sender->fund_wallet < $amount) {
                abort(422, 'Insufficient Fund Wallet balance.');
            }

            $sender->decrement('fund_wallet', $amount);
            $recipient->increment('main_wallet', $amount);

            return Transfer::create([
                'from_user_id' => $sender->id,
                'to_user_id' => $recipient->id,
                'type' => 'p2p_transfer',
                'amount' => $amount,
                'fee' => 0,
                'status' => 'Completed',
                'remark' => $validated['remark'] ?? "P2P transfer to {$recipient->username}",
            ]);
        });

        return response()->json([
            'message' => "{$amount} USDT transferred successfully!",
            'transfer' => $transfer->load(['fromUser:id,uid,username', 'toUser:id,uid,username']),
        ]);
    }

    public function transferHistory(Request $request)
    {
        $userId = $request->user()->id;
        $transfers = Transfer::where('type', 'p2p_transfer')
            ->where(fn ($q) => $q->where('from_user_id', $userId)->orWhere('to_user_id', $userId))
            ->with(['fromUser:id,uid,username', 'toUser:id,uid,username'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['transfers' => $transfers]);
    }

    public function convertFund(Request $request)
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:1', 'max:1000000'],
        ]);

        $amount = round((float) $validated['amount'], 2);

        $transfer = DB::transaction(function () use ($request, $amount) {
            $user = User::where('id', $request->user()->id)->lockForUpdate()->first();
            if ((float) $user->fund_wallet < $amount) {
                abort(422, 'Insufficient Fund Wallet balance.');
            }

            $user->decrement('fund_wallet', $amount);
            $user->increment('main_wallet', $amount);

            return Transfer::create([
                'from_user_id' => $user->id,
                'to_user_id' => $user->id,
                'type' => 'internal_convert',
                'amount' => $amount,
                'fee' => 0,
                'status' => 'Completed',
                'remark' => 'Fund Wallet to Main Wallet (1:1 Instant)',
            ]);
        });

        return response()->json([
            'message' => "Converted {$amount} USDT from Fund Wallet to Main Wallet!",
            'transfer' => $transfer,
        ]);
    }

    public function convertHistory(Request $request)
    {
        $converts = Transfer::where('type', 'internal_convert')
            ->where('from_user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['converts' => $converts]);
    }

    public function packages()
    {
        return response()->json([
            'packages' => Package::where('is_active', true)->orderBy('min_amount')->get(),
        ]);
    }

    public function topup(Request $request)
    {
        $validated = $request->validate([
            'beneficiary_username' => ['required', 'string', 'max:50'],
            'package_id' => ['required', 'integer', 'exists:packages,id'],
            'amount' => ['required', 'numeric', 'min:1'],
        ]);

        $amount = round((float) $validated['amount'], 2);

        $investment = DB::transaction(function () use ($request, $validated, $amount) {
            $buyer = User::where('id', $request->user()->id)->lockForUpdate()->first();
            $beneficiary = User::where('username', $validated['beneficiary_username'])
                ->orWhere('uid', $validated['beneficiary_username'])
                ->lockForUpdate()
                ->first();

            if (!$beneficiary) {
                abort(422, 'Beneficiary username or UID not found.');
            }

            $package = Package::findOrFail($validated['package_id']);
            if ($amount < (float) $package->min_amount || $amount > (float) $package->max_amount) {
                abort(422, "Amount must be between ₹{$package->min_amount} and ₹{$package->max_amount} for {$package->name}.");
            }

            if ((float) $buyer->fund_wallet < $amount) {
                abort(422, 'Insufficient Fund Wallet balance.');
            }

            $buyer->decrement('fund_wallet', $amount);

            $beneficiary->increment('package_value', $amount);
            $beneficiary->increment('capping_limit', round($amount * (float) $package->capping_multiplier, 2));
            if ($beneficiary->status !== 'Active') {
                $beneficiary->update(['status' => 'Active', 'activated_at' => now()]);
            }

            $investment = Investment::create([
                'buyer_id' => $buyer->id,
                'beneficiary_id' => $beneficiary->id,
                'package_id' => $package->id,
                'package_name' => $package->name,
                'amount' => $amount,
                'daily_roi_percent' => $package->daily_roi_percent,
                'capping_multiplier' => $package->capping_multiplier,
                'status' => 'Active',
            ]);

            // Credit Direct Sponsor Bonus if sponsor exists and is Active
            if ($beneficiary->sponsor_id) {
                $sponsor = User::where('id', $beneficiary->sponsor_id)->lockForUpdate()->first();
                if ($sponsor && $sponsor->status === 'Active') {
                    $rawBonus = round($amount * ((float) $package->direct_bonus_percent / 100), 2);
                    $remainingCap = max(0, (float) $sponsor->capping_limit - (float) $sponsor->capping_earned);
                    $creditedBonus = min($rawBonus, $remainingCap);

                    if ($creditedBonus > 0) {
                        $sponsor->increment('direct_income', $creditedBonus);
                        $sponsor->increment('main_wallet', $creditedBonus);
                        $sponsor->increment('capping_earned', $creditedBonus);

                        IncomeLog::create([
                            'user_id' => $sponsor->id,
                            'source_user_id' => $beneficiary->id,
                            'type' => 'direct',
                            'amount' => $creditedBonus,
                            'remark' => "Direct Sponsor Bonus from {$beneficiary->username} ({$package->direct_bonus_percent}%)",
                        ]);
                    }
                }
            }

            // Propagate Left/Right business & calculate real-time Binary Matching, Sponsor Matching & Rank Rewards
            $savedRanks = json_decode((string) SystemSetting::getValue('rank_rewards_config', ''), true);
            $rankDefs = (is_array($savedRanks) && count($savedRanks) > 0) ? $savedRanks : NetworkController::defaultRanks();

            $countLegActive = function (int $rootId, string $side): int {
                $legRoot = User::where('binary_parent_id', $rootId)->where('binary_side', $side)->first();
                if (!$legRoot) {
                    return 0;
                }
                $all = User::select('id', 'binary_parent_id', 'status')->get()->groupBy('binary_parent_id');
                $queue = [$legRoot->id];
                $visited = [$legRoot->id => true];
                $active = $legRoot->status === 'Active' ? 1 : 0;
                while (!empty($queue)) {
                    $next = [];
                    foreach ($queue as $pid) {
                        foreach ($all->get($pid, collect()) as $child) {
                            if (!isset($visited[$child->id])) {
                                $visited[$child->id] = true;
                                $next[] = $child->id;
                                if ($child->status === 'Active') {
                                    $active++;
                                }
                            }
                        }
                    }
                    $queue = $next;
                }
                return $active;
            };

            $currNode = $beneficiary;
            $visitedAncestors = [$beneficiary->id => true];
            $depth = 0;

            while ($currNode->binary_parent_id && $depth < 50) {
                $parentId = (int) $currNode->binary_parent_id;
                if (isset($visitedAncestors[$parentId])) {
                    break;
                }
                $visitedAncestors[$parentId] = true;

                $upline = User::where('id', $parentId)->lockForUpdate()->first();
                if (!$upline) {
                    break;
                }

                if ($currNode->binary_side === 'right') {
                    $upline->increment('right_business', $amount);
                } else {
                    $upline->increment('left_business', $amount);
                }
                $upline->refresh();

                if ($upline->status === 'Active') {
                    // 1. Binary Matching Income (10% of newly matched Left/Right volume)
                    $matchedTotal = min((float) $upline->left_business, (float) $upline->right_business);
                    $alreadyMatchedVol = round((float) $upline->binary_income * 10, 2);
                    $newMatchedVol = round(max(0, $matchedTotal - $alreadyMatchedVol), 2);

                    if ($newMatchedVol > 0) {
                        $rawBinary = round($newMatchedVol * 0.10, 2);
                        $remCap = max(0, (float) $upline->capping_limit - (float) $upline->capping_earned);
                        $creditedBinary = min($rawBinary, $remCap);

                        if ($creditedBinary > 0) {
                            $upline->increment('binary_income', $creditedBinary);
                            $upline->increment('main_wallet', $creditedBinary);
                            $upline->increment('capping_earned', $creditedBinary);

                            IncomeLog::create([
                                'user_id' => $upline->id,
                                'source_user_id' => $beneficiary->id,
                                'type' => 'binary',
                                'amount' => $creditedBinary,
                                'remark' => "Binary Matching Paid {$creditedBinary} USDT on {$newMatchedVol} USDT matched volume",
                            ]);

                            // 2. 20% Sponsor Matching Income to upline's direct sponsor
                            if ($upline->sponsor_id) {
                                $uplineSponsor = User::where('id', $upline->sponsor_id)->lockForUpdate()->first();
                                if ($uplineSponsor && $uplineSponsor->status === 'Active') {
                                    $rawSponsorMatch = round($creditedBinary * 0.20, 2);
                                    $sponsorRemCap = max(0, (float) $uplineSponsor->capping_limit - (float) $uplineSponsor->capping_earned);
                                    $creditedSponsorMatch = min($rawSponsorMatch, $sponsorRemCap);

                                    if ($creditedSponsorMatch > 0) {
                                        $uplineSponsor->increment('sponsor_matching_income', $creditedSponsorMatch);
                                        $uplineSponsor->increment('main_wallet', $creditedSponsorMatch);
                                        $uplineSponsor->increment('capping_earned', $creditedSponsorMatch);

                                        IncomeLog::create([
                                            'user_id' => $uplineSponsor->id,
                                            'source_user_id' => $upline->id,
                                            'type' => 'direct_binary',
                                            'amount' => $creditedSponsorMatch,
                                            'remark' => "20% Sponsor Matching Paid {$creditedSponsorMatch} USDT from {$upline->username}",
                                        ]);
                                    }
                                }
                            }
                        }
                    }

                    // 3. Automatic Royalty Rank Reward check
                    $leftActive = $countLegActive($upline->id, 'left');
                    $rightActive = $countLegActive($upline->id, 'right');
                    $uplinePairs = min($leftActive, $rightActive);

                    foreach ($rankDefs as $rank) {
                        $reqPairs = (int) ($rank['pairs'] ?? 0);
                        $rewardAmt = (float) ($rank['reward_amount'] ?? 0);
                        $rankName = (string) ($rank['name'] ?? '');
                        if ($reqPairs > 0 && $rewardAmt > 0 && $uplinePairs >= $reqPairs) {
                            $alreadyRewarded = IncomeLog::where('user_id', $upline->id)
                                ->where('type', 'reward')
                                ->where('remark', 'like', "%{$rankName} Royalty Reward%")
                                ->exists();
                            if (!$alreadyRewarded) {
                                $upline->increment('reward_income', $rewardAmt);
                                $upline->increment('main_wallet', $rewardAmt);
                                IncomeLog::create([
                                    'user_id' => $upline->id,
                                    'source_user_id' => $beneficiary->id,
                                    'type' => 'reward',
                                    'amount' => $rewardAmt,
                                    'remark' => "{$rankName} Royalty Reward ({$reqPairs} pairs achieved)",
                                ]);
                            }
                        }
                    }
                }

                $currNode = $upline;
                $depth++;
            }

            return $investment;
        });

        return response()->json([
            'message' => "Topup of {$amount} USDT activated successfully!",
            'investment' => $investment->load(['buyer:id,uid,username', 'beneficiary:id,uid,username']),
        ], 201);
    }

    public function orderHistory(Request $request)
    {
        $userId = $request->user()->id;
        $orders = Investment::where('buyer_id', $userId)
            ->orWhere('beneficiary_id', $userId)
            ->with(['buyer:id,uid,username', 'beneficiary:id,uid,username'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['orders' => $orders]);
    }

    public function withdraw(Request $request)
    {
        $minWithdraw = (float) SystemSetting::getValue('min_withdrawal_inr', '10');
        $feePercent = (float) SystemSetting::getValue('withdrawal_fee_percent', '5');
        $usdtRate = (float) SystemSetting::getValue('usdt_rate', '85');
        $autoSettle = SystemSetting::getValue('sandbox_auto_settle', '1') === '1';

        $validated = $request->validate([
            'amount_inr' => ['required', 'numeric', "min:{$minWithdraw}", 'max:1000000'],
            'network' => ['nullable', 'in:BNB Smart Chain (BEP20),Ethereum (ERC20),TRON (TRC20)'],
            'destination_address' => ['required', 'string', 'max:100'],
            'instant_test_payout' => ['nullable', 'boolean'],
        ]);

        $network = $validated['network'] ?? 'BNB Smart Chain (BEP20)';
        if ($network === 'TRON (TRC20)') {
            if (!preg_match('/^T[a-zA-Z0-9]{33}$/', $validated['destination_address'])) {
                return response()->json(['message' => 'Invalid TRON (TRC20) address. Must start with T and be 34 characters.'], 422);
            }
        } else {
            if (!preg_match('/^0x[a-fA-F0-9]{40}$/', $validated['destination_address'])) {
                return response()->json(['message' => 'Invalid BEP20/ERC20 address. Must start with 0x followed by 40 hex characters.'], 422);
            }
        }

        $amountInr = round((float) $validated['amount_inr'], 2);
        $feeInr = round($amountInr * ($feePercent / 100), 2);
        $netInr = round($amountInr - $feeInr, 2);
        $amountUsdt = round($netInr / max(1, $usdtRate), 6);
        $useInstantTest = ($validated['instant_test_payout'] ?? true) && $autoSettle;

        $withdrawal = DB::transaction(function () use ($request, $validated, $network, $amountInr, $feeInr, $netInr, $amountUsdt, $useInstantTest) {
            $user = User::where('id', $request->user()->id)->lockForUpdate()->first();
            if ((float) $user->main_wallet < $amountInr) {
                abort(422, 'Insufficient Main Wallet balance.');
            }

            $user->decrement('main_wallet', $amountInr);

            $txHash = null;
            $status = 'Pending';

            if ($useInstantTest) {
                $txHash = $network === 'TRON (TRC20)' ? bin2hex(random_bytes(32)) : ('0x' . bin2hex(random_bytes(32)));
                $status = 'Completed';

                // If destination matches user's sandbox wallet, credit Test USDT immediately
                $sandboxWallet = CryptoWallet::where('user_id', $user->id)
                    ->where('address', $validated['destination_address'])
                    ->where('is_sandbox', true)
                    ->lockForUpdate()
                    ->first();

                if ($sandboxWallet) {
                    $sandboxWallet->increment('usdt_balance', $amountUsdt);
                }
            }

            return Withdrawal::create([
                'user_id' => $user->id,
                'wallet_source' => 'main_wallet',
                'amount_inr' => $amountInr,
                'fee_inr' => $feeInr,
                'net_inr' => $netInr,
                'amount_usdt' => $amountUsdt,
                'destination_address' => $validated['destination_address'],
                'network' => $network,
                'tx_hash' => $txHash,
                'is_test_payout' => $useInstantTest,
                'status' => $status,
                'reviewed_at' => $useInstantTest ? now() : null,
            ]);
        });

        $msg = $withdrawal->status === 'Completed'
            ? "Test Crypto Payout Settled! {$amountUsdt} USDT sent to {$withdrawal->destination_address}."
            : 'Crypto Withdrawal request submitted! Awaiting Admin payout.';

        return response()->json(['message' => $msg, 'withdrawal' => $withdrawal], 201);
    }

    public function withdrawalHistory(Request $request)
    {
        $withdrawals = Withdrawal::where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['withdrawals' => $withdrawals]);
    }
}
