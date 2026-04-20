'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminService } from '@/services';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Intentar cargar estadísticas básicas si existen, sino mostrar solo menú
        const loadStats = async () => {
            try {
                const data = await adminService.getDashboard();
                setStats(data);
            } catch (error) {
                console.error('Error loading admin stats', error);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, []);

    const menuItems = [
        {
            title: 'Usuarios',
            description: 'Gestionar usuarios, roles y bloqueos.',
            href: '/dashboard/admin/users',
            icon: '👥',
            color: 'bg-blue-50 text-blue-700',
            count: stats?.totalUsers
        },
        {
            title: 'Pistas',
            description: 'Activar o desactivar pistas y ver estado.',
            href: '/dashboard/admin/courts',
            icon: 'court',
            color: 'bg-green-50 text-green-700',
            count: stats?.totalCourts
        },
        {
            title: 'Aprobar Partidos',
            description: 'Revisar y validar resultados de partidos.',
            href: '/dashboard/admin/matches',
            icon: '✓',
            color: 'bg-yellow-50 text-yellow-700',
            count: stats?.pendingMatches
        },
        {
            title: 'Bloqueo Horarios',
            description: 'Bloquear pistas por mantenimiento o torneos.',
            href: '/dashboard/admin/schedules',
            icon: '📅',
            color: 'bg-red-50 text-red-700',
        },
        {
            title: 'Agenda Diaria',
            description: 'Ver ocupación de pistas por día y hora.',
            href: '/dashboard/admin/daily-view',
            icon: '📅',
            color: 'bg-indigo-50 text-indigo-700',
        },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                <p className="text-gray-600 mt-2">Gestión integral del Padel Club</p>
            </div>

            {loading ? (
                <div className="text-center py-12">Cargando panel...</div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {menuItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-xl ${item.color} text-2xl`}>
                                    {item.icon === 'court' ? (
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                        </svg>
                                    ) : item.icon}
                                </div>
                                {item.count !== undefined && (
                                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold">
                                        {item.count}
                                    </span>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                                {item.title}
                            </h3>
                            <p className="text-gray-500 mt-2 text-sm">
                                {item.description}
                            </p>
                        </Link>
                    ))}

                    {/* Card Adicional: Ver Ranking Global */}
                    <Link
                        href="/dashboard/ranking"
                        className="group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 rounded-xl bg-purple-50 text-purple-700 text-2xl">
                                🏆
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                            Ver Ranking Global
                        </h3>
                        <p className="text-gray-500 mt-2 text-sm">
                            Acceso directo a la tabla de clasificación.
                        </p>
                    </Link>
                </div>
            )}
        </div>
    );
}
