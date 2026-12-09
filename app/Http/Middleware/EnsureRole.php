<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Pakai di route: ->middleware('role:admin') atau 'role:admin,kasir'.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        abort_unless(in_array($request->user('admin')?->role, $roles, true), 403);

        return $next($request);
    }
}
