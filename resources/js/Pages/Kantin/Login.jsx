import { Head, Link, useForm } from '@inertiajs/react';

const field =
    'w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm ring-1 ring-brand-100 placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500';

export default function Login() {
    const form = useForm({ username: '', password: '', remember: false });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('dapur.login'), { onFinish: () => form.reset('password') });
    };

    return (
        <div className="grid min-h-screen place-items-center bg-canvas px-4 text-brand-900">
            <Head title="Masuk" />
            <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-brand-100 bg-white p-6">
                <div className="mb-6 flex items-center gap-2.5">
                    <span className="h-9 w-9 rounded-lg border border-dashed border-brand-300 bg-brand-50" />
                    <div>
                        <p className="font-semibold leading-tight text-brand-800">KantinAdifah</p>
                        <p className="text-xs text-gray-500">Masuk untuk staf dapur &amp; kasir</p>
                    </div>
                </div>

                <label className="mb-1.5 block text-sm font-medium" htmlFor="username">Username</label>
                <input
                    id="username"
                    value={form.data.username}
                    onChange={(e) => form.setData('username', e.target.value)}
                    className={field}
                    autoComplete="username"
                    autoFocus
                />
                {form.errors.username && <p className="mt-1 text-xs text-red-600">{form.errors.username}</p>}

                <label className="mb-1.5 mt-4 block text-sm font-medium" htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={form.data.password}
                    onChange={(e) => form.setData('password', e.target.value)}
                    className={field}
                    autoComplete="current-password"
                />
                {form.errors.password && <p className="mt-1 text-xs text-red-600">{form.errors.password}</p>}

                <label className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                    <input
                        type="checkbox"
                        checked={form.data.remember}
                        onChange={(e) => form.setData('remember', e.target.checked)}
                        className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                    />
                    Ingat saya
                </label>

                <button
                    disabled={form.processing}
                    className="mt-5 w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                    Masuk
                </button>

                <Link href={route('menu')} className="mt-4 block text-center text-sm text-brand-600 hover:text-brand-800">
                    Kembali ke menu
                </Link>
            </form>
        </div>
    );
}
