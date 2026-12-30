<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/storage/{path}', function (string $path) {
    $base = realpath(storage_path('app/public'));
    $target = $base ? realpath($base . DIRECTORY_SEPARATOR . $path) : false;
    if (!$base || !$target || !str_starts_with($target, $base . DIRECTORY_SEPARATOR) || !is_file($target)) {
        abort(404);
    }
    return response()->file($target);
})->where('path', '.*');
