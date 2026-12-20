import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <AuthLayout title="Lupa Kata Sandi" description="Masukkan email terdaftar untuk menerima tautan reset kata sandi">
            <Head title="Lupa Kata Sandi — Fashion OS" />

            {status && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5 text-center text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    {status}
                </div>
            )}

            <div className="space-y-5">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="email" className="text-xs font-semibold">
                            Alamat Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            autoComplete="off"
                            value={data.email}
                            autoFocus
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="owner@tokoanda.com"
                            className="rounded-xl bg-white/75 dark:bg-slate-900/60"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <Button
                        className="ios-press w-full rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                        disabled={processing}
                    >
                        {processing && <LoaderCircle className="mr-1.5 h-4 w-4 animate-spin" />}
                        Kirim Tautan Reset Kata Sandi
                    </Button>
                </form>

                <div className="space-x-1 text-center text-xs text-slate-600 dark:text-slate-300">
                    <span>Kembali ke halaman</span>
                    <TextLink href={route('login')} className="font-semibold text-cyan-800 dark:text-cyan-300">
                        Masuk
                    </TextLink>
                </div>
            </div>
        </AuthLayout>
    );
}
