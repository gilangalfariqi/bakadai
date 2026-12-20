import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/auth-layout';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthLayout
            title="Verifikasi Alamat Email"
            description="Silakan klik tautan verifikasi yang telah kami kirimkan ke alamat email Anda."
        >
            <Head title="Verifikasi Email — Fashion OS" />

            {status === 'verification-link-sent' && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5 text-center text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    Tautan verifikasi baru telah dikirim ke alamat email Anda.
                </div>
            )}

            <form onSubmit={submit} className="space-y-4 text-center">
                <Button
                    disabled={processing}
                    className="ios-press w-full rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                >
                    {processing && <LoaderCircle className="mr-1.5 h-4 w-4 animate-spin" />}
                    Kirim Ulang Email Verifikasi
                </Button>

                <TextLink href={route('logout')} method="post" className="mx-auto block text-xs font-semibold">
                    Keluar dari Akun
                </TextLink>
            </form>
        </AuthLayout>
    );
}
