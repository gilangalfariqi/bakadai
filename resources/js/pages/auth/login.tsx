import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Masuk ke Toko Anda" description="Masukkan email dan kata sandi akun Fashion OS Anda">
            <Head title="Masuk — Fashion OS" />

            {status && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5 text-center text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    {status}
                </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="grid gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="email" className="text-xs font-semibold">
                            Alamat Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="owner@tokoanda.com"
                            className="rounded-xl bg-white/75 dark:bg-slate-900/60"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-1.5">
                        <div className="flex items-center">
                            <Label htmlFor="password" className="text-xs font-semibold">
                                Kata Sandi
                            </Label>
                            {canResetPassword && (
                                <TextLink href={route('password.request')} className="ml-auto text-xs font-medium" tabIndex={5}>
                                    Lupa kata sandi?
                                </TextLink>
                            )}
                        </div>
                        <Input
                            id="password"
                            type="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="••••••••"
                            className="rounded-xl bg-white/75 dark:bg-slate-900/60"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-2.5">
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', Boolean(checked))}
                            tabIndex={3}
                        />
                        <Label htmlFor="remember" className="cursor-pointer text-xs text-slate-600 dark:text-slate-300">
                            Ingat saya di perangkat ini
                        </Label>
                    </div>

                    <Button
                        type="submit"
                        className="ios-press mt-2 w-full rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                        tabIndex={4}
                        disabled={processing}
                    >
                        {processing && <LoaderCircle className="mr-1.5 h-4 w-4 animate-spin" />}
                        Masuk ke Dashboard
                    </Button>
                </div>

                <div className="text-center text-xs text-slate-600 dark:text-slate-300">
                    Belum punya akun toko?{' '}
                    <TextLink href={route('register')} tabIndex={5} className="font-semibold text-cyan-800 dark:text-cyan-300">
                        Daftar Gratis
                    </TextLink>
                </div>
            </form>
        </AuthLayout>
    );
}
