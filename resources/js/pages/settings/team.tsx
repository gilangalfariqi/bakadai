import OwnerPinModal from '@/components/owner-pin-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type TeamMemberRow = {
    id: string;
    name: string;
    email: string;
    role: string;
    is_self: boolean;
    created_at: string | null;
};

type RoleOption = {
    value: string;
    label: string;
    can_view_cogs: boolean;
};

interface TeamSettingsProps {
    members: TeamMemberRow[];
    roles: RoleOption[];
    isOwner: boolean;
    hasOwnerPin: boolean;
}

export default function TeamSettingsPage({ members, roles, isOwner, hasOwnerPin }: TeamSettingsProps) {
    const [pinTestOpen, setPinTestOpen] = useState(false);
    const [pinTestResult, setPinTestResult] = useState<string | null>(null);

    const memberForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'sales_pos',
    });

    const pinForm = useForm({
        owner_pin: '',
        current_password: '',
    });

    const submitMember: FormEventHandler = (e) => {
        e.preventDefault();
        memberForm.post('/dashboard/settings/team', {
            preserveScroll: true,
            onSuccess: () => memberForm.reset('name', 'email', 'password'),
        });
    };

    const submitOwnerPin: FormEventHandler = (e) => {
        e.preventDefault();
        pinForm.post('/dashboard/settings/owner-pin', {
            preserveScroll: true,
            onSuccess: () => pinForm.reset('owner_pin', 'current_password'),
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Tim, Role & PIN Owner', href: '/dashboard/settings/team' }]}>
            <Head title="Manajemen Tim, 9 Role & PIN Owner — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4 dark:border-stone-800">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                            <Users className="h-6 w-6 text-emerald-700" />
                            Manajemen Tim, Hak Akses HPP &amp; PIN 6-Digit Owner
                        </h1>
                        <p className="text-sm text-stone-600 dark:text-stone-400">
                            Atur 9 role toko secara granular. Role Kasir POS, Grosir, Gudang/QC, &amp; Produksi otomatis tidak bisa melihat HPP modal dan Laba-Rugi.
                        </p>
                    </div>
                    {hasOwnerPin && (
                        <Button type="button" size="sm" variant="outline" onClick={() => setPinTestOpen(true)}>
                            <ShieldCheck className="mr-1.5 h-4 w-4 text-emerald-700" />
                            Uji Verifikasi PIN Owner
                        </Button>
                    )}
                </header>

                {pinTestResult && (
                    <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                        {pinTestResult}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    <form
                        onSubmit={submitMember}
                        className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
                    >
                        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                            <UserPlus className="h-4 w-4 text-emerald-700" />
                            Tambah Staf Baru
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="staf_name">Nama Staf</Label>
                                <Input
                                    id="staf_name"
                                    value={memberForm.data.name}
                                    onChange={(e) => memberForm.setData('name', e.target.value)}
                                    placeholder="Rina Kasir"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="staf_email">Email Login</Label>
                                <Input
                                    id="staf_email"
                                    type="email"
                                    value={memberForm.data.email}
                                    onChange={(e) => memberForm.setData('email', e.target.value)}
                                    placeholder="rina@toko.id"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="staf_pass">Password Awal</Label>
                                <Input
                                    id="staf_pass"
                                    type="password"
                                    minLength={8}
                                    value={memberForm.data.password}
                                    onChange={(e) => memberForm.setData('password', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="staf_role">Role Toko</Label>
                                <select
                                    id="staf_role"
                                    value={memberForm.data.role}
                                    onChange={(e) => memberForm.setData('role', e.target.value)}
                                    className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                >
                                    {roles
                                        .filter((r) => isOwner || r.value !== 'owner')
                                        .map((r) => (
                                            <option key={r.value} value={r.value}>
                                                {r.label}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        </div>
                        <Button type="submit" size="sm" disabled={memberForm.processing}>
                            Simpan Akun Staf
                        </Button>
                    </form>

                    {isOwner && (
                        <form
                            onSubmit={submitOwnerPin}
                            className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
                        >
                            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                                <KeyRound className="h-4 w-4 text-amber-700" />
                                Pengaturan PIN 6-Digit Owner ({hasOwnerPin ? 'Aktif' : 'Belum Diatur'})
                            </h2>
                            <p className="text-xs text-stone-500">
                                Digunakan untuk mengotorisasi void struk, koreksi kurang stok, harga nego di bawah floor price, &amp; override limit kasbon.
                            </p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <Label htmlFor="new_pin">PIN 6-Digit Baru</Label>
                                    <Input
                                        id="new_pin"
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={pinForm.data.owner_pin}
                                        onChange={(e) =>
                                            pinForm.setData('owner_pin', e.target.value.replace(/\D/g, '').slice(0, 6))
                                        }
                                        placeholder="6 digit angka"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="cur_pass">Password Akun Owner</Label>
                                    <Input
                                        id="cur_pass"
                                        type="password"
                                        value={pinForm.data.current_password}
                                        onChange={(e) => pinForm.setData('current_password', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            {pinForm.errors.current_password && (
                                <p className="text-xs text-red-600">{pinForm.errors.current_password}</p>
                            )}
                            <Button type="submit" size="sm" disabled={pinForm.processing}>
                                Simpan PIN 6-Digit Owner
                            </Button>
                        </form>
                    )}
                </div>

                <section className="overflow-x-auto rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-900">
                            <tr>
                                <th className="px-4 py-2.5">Nama</th>
                                <th className="px-4 py-2.5">Email</th>
                                <th className="px-4 py-2.5">Akses HPP &amp; Laba</th>
                                <th className="px-4 py-2.5">Role Aktif</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                            {members.map((m) => {
                                const roleInfo = roles.find((r) => r.value === m.role);
                                return (
                                    <tr key={m.id}>
                                        <td className="px-4 py-2.5 font-semibold text-stone-900 dark:text-stone-100">
                                            {m.name} {m.is_self && <span className="text-emerald-700">(Anda)</span>}
                                        </td>
                                        <td className="px-4 py-2.5 font-mono text-stone-600 dark:text-stone-400">
                                            {m.email}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            {roleInfo?.can_view_cogs ? (
                                                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                                                    Boleh Lihat HPP
                                                </span>
                                            ) : (
                                                <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                                                    HPP Tersembunyi
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <select
                                                value={m.role}
                                                disabled={m.is_self || (!isOwner && m.role === 'owner')}
                                                onChange={(e) =>
                                                    router.post(
                                                        `/dashboard/settings/team/${m.id}/role`,
                                                        { role: e.target.value },
                                                        { preserveScroll: true },
                                                    )
                                                }
                                                className="rounded border border-stone-300 bg-white px-2 py-1 text-xs dark:border-stone-700 dark:bg-stone-900"
                                            >
                                                {roles
                                                    .filter((r) => isOwner || r.value !== 'owner')
                                                    .map((r) => (
                                                        <option key={r.value} value={r.value}>
                                                            {r.label}
                                                        </option>
                                                    ))}
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </section>
            </div>

            <OwnerPinModal
                open={pinTestOpen}
                onClose={() => setPinTestOpen(false)}
                onVerified={() => {
                    setPinTestOpen(false);
                    setPinTestResult('PIN 6-Digit Owner valid dan berhasil diverifikasi.');
                }}
            />
        </AppLayout>
    );
}
