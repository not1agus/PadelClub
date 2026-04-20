'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';

export default function DashboardPage() {
    const router = useRouter();
    const { user, setUser, logout } = useAuthStore();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Verificar autenticación
        if (!authService.isAuthenticated()) {
            router.push('/login');
            return;
        }

        // Cargar usuario del localStorage
        const storedUser = authService.getUser();
        if (storedUser) {
            setUser(storedUser);
        }
        setLoading(false);
    }, [router, setUser]);

    const handleLogout = async () => {
        await authService.logout();
        logout();
        router.push('/');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Cargando...</div>
            </div>
        );
    }

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'RESPONSABLE';

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-bold text-primary">🎾 Padel Club</h1>
                            <div className="hidden md:flex gap-4">
                                <Link href="/dashboard" className="text-gray-700 hover:text-primary">
                                    Inicio
                                </Link>
                                <Link href="/dashboard/reservations" className="text-gray-700 hover:text-primary">
                                    Reservas
                                </Link>
                                <Link href="/dashboard/ranking" className="text-gray-700 hover:text-primary">
                                    Ranking
                                </Link>
                                <Link href="/dashboard/news" className="text-gray-700 hover:text-primary">
                                    Novedades
                                </Link>
                                {isAdmin && (
                                    <Link href="/dashboard/admin" className="text-gray-700 hover:text-primary">
                                        Admin
                                    </Link>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-700">Hola, {user?.name}</span>
                            <button onClick={handleLogout} className="btn btn-outline">
                                Cerrar Sesión
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">
                        ¡Bienvenido al Dashboard! 👋
                    </h2>
                    <p className="text-gray-600 mt-2">
                        Gestiona tus reservas, participa en el ranking y mucho más.
                    </p>
                </div>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <Link href="/dashboard/reservations/new" className="card hover:shadow-xl cursor-pointer">
                        <div className="text-4xl mb-4">📅</div>
                        <h3 className="text-xl font-bold mb-2">Nueva Reserva</h3>
                        <p className="text-gray-600">Reserva una pista para tu próximo partido</p>
                    </Link>

                    <Link href="/dashboard/reservations" className="card hover:shadow-xl cursor-pointer">
                        <div className="text-4xl mb-4">📋</div>
                        <h3 className="text-xl font-bold mb-2">Mis Reservas</h3>
                        <p className="text-gray-600">Ver y gestionar tus reservas</p>
                    </Link>

                    <Link href="/dashboard/ranking" className="card hover:shadow-xl cursor-pointer">
                        <div className="text-4xl mb-4">🏆</div>
                        <h3 className="text-xl font-bold mb-2">Ranking</h3>
                        <p className="text-gray-600">Consulta tu posición en el ranking</p>
                    </Link>
                </div>

                {/* User Info */}
                <div className="card">
                    <h3 className="text-xl font-bold mb-4">Mi Perfil</h3>
                    <div className="space-y-2">
                        <p><span className="font-medium">Nombre:</span> {user?.name}</p>
                        <p><span className="font-medium">Email:</span> {user?.email}</p>
                        <p><span className="font-medium">Rol:</span> {user?.role === 'ADMIN' ? 'Administrador' : 'Jugador'}</p>
                        <div className="mt-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
                            <span className="block text-sm text-primary-600 font-bold uppercase tracking-wider mb-1">Tu Categoría Actual</span>
                            {user?.categories && user.categories.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.categories.map((uc) => (
                                        <span key={uc.id} className="text-2xl font-black text-primary-900">
                                            {uc.category.name}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <span className="text-gray-500 italic">Sin categoría asignada</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Admin Quick Access */}
                {isAdmin && (
                    <div className="mt-8 card bg-gradient-to-r from-primary-50 to-secondary-50">
                        <h3 className="text-xl font-bold mb-4">⚙️ Panel de Administración</h3>
                        <div className="grid md:grid-cols-4 gap-4">
                            <Link href="/dashboard/admin/users" className="btn btn-outline">
                                Usuarios
                            </Link>
                            <Link href="/dashboard/admin/courts" className="btn btn-outline">
                                Pistas
                            </Link>
                            <Link href="/dashboard/admin/matches" className="btn btn-outline">
                                Aprobar Partidos
                            </Link>
                            <Link href="/dashboard/admin/schedules" className="btn btn-outline">
                                Horarios Bloqueados
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
