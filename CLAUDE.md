# AGENTS.md

## Scope & Editing Guards (CRITICAL)
- **Targeted edits only:** Modify ONLY files explicitly requested in the prompt.
- **No unrequested refactoring:** Do not reformat, rewrite, or clean up surrounding code, methods, or classes.
- **Diff minimization:** Provide surgical diffs. Do not touch existing migrations, seeders, or routes unless directed.
- **Ask first:** Stop and prompt the user before creating new files or touching files outside the prompt scope.

## Architecture Rules
- **Controllers:** Keep thin. Delegate logic to Services, Actions, or Form Requests. No raw SQL or inline validation.
- **Validation:** Use Form Requests (`app/Http/Requests`).
- **Eloquent:** Use eager loading (`with()`) to prevent N+1 queries.
- **Secrets:** Never touch `.env`. Use `config('service.key')`, never `env()` in app code.

## Verification Commands
Run only scoped commands on touched files:
```bash
./vendor/bin/pint --dirty --test        # Lint git-modified files only
php artisan test --filter=TargetedTest   # Run single targeted test
./vendor/bin/phpstan analyse [file]      # Scoped static analysis
php artisan optimize:clear               # Flush cache if needed