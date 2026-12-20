import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            title="Konfirmasi Kata Sandi"
            description="Area ini dilindungi. Masukkan kata sandi Anda terlebih dahulu untuk melanjutkan."
        >
            <Head title="Konfirmasi Kata Sandi — Fashion OS" />

            <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="password" className="text-xs font-semibold">
                        Kata Sandi
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        placeholder="Masukkan kata sandi Anda"
                        autoComplete="current-password"
                        value={data.password}
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                        className="rounded-xl bg-white/75 dark:bg-slate-900/60"
                    />
                    <InputError message={errors.password} />
                </div>

                <Button
                    className="ios-press w-full rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                    disabled={processing}
                >
                    {processing && <LoaderCircle className="mr-1.5 h-4 w-4 animate-spin" />}
                    Konfirmasi &amp; Lanjutkan
                </Button>
            </form>
        </AuthLayout>
    );
}
