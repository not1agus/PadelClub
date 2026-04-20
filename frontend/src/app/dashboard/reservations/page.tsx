'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { reservationsService } from '@/services';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ReservationsPage() {
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadReservations();
    }, []);

    const loadReservations = async () => {
        try {
            const data = await reservationsService.getMyReservations();
            setReservations(data.reservations);
        } catch (error) {
            console.error('Error cargando reservas', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id: string) => {
        if (!confirm('¿Estás seguro de cancelar esta reserva?')) return;

        try {
            await reservationsService.cancel(id);
            loadReservations(); // Recargar lista
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error al cancelar la reserva');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Mis Reservas</h1>
                    <Link href="/dashboard/reservations/new" className="btn btn-primary">
                        + Nueva Reserva
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-12 text-gray-500">Cargando reservas...</div>
                ) : reservations.length > 0 ? (
                    <div className="grid gap-6">
                        {reservations.map((res) => (
                            <div key={res.id} className="card flex flex-col md:flex-row justify-between items-center gap-4">
                                <div className="flex items-center gap-6">
                                    <div className="bg-primary-50 p-4 rounded-lg text-center min-w-[100px]">
                                        <div className="text-3xl font-bold text-primary">
                                            {format(new Date(res.startTime), 'd', { locale: es })}
                                        </div>
                                        <div className="text-sm font-medium text-primary-800 uppercase">
                                            {format(new Date(res.startTime), 'MMM', { locale: es })}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{res.court.name}</h3>
                                        <p className="text-gray-600">
                                            {format(new Date(res.startTime), 'HH:mm', { locale: es })} - {format(new Date(res.endTime), 'HH:mm', { locale: es })}
                                        </p>
                                        <div className="flex gap-2 mt-2">
                                            {res.isForRanking && (
                                                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">
                                                    🏆 Partido Ranking
                                                </span>
                                            )}
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${new Date(res.startTime) < new Date() ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-700'
                                                }`}>
                                                {new Date(res.startTime) < new Date() ? 'Finalizada' : 'Activa'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {new Date(res.startTime) > new Date() && (
                                    <button
                                        onClick={() => handleCancel(res.id)}
                                        className="text-red-600 hover:text-red-800 font-medium px-4 py-2 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                                    >
                                        Cancelar Reserva
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="text-6xl mb-4">📅</div>
                        <h3 className="text-xl font-medium text-gray-900 mb-2">No tienes reservas activas</h3>
                        <p className="text-gray-500 mb-6">¿Preparado para jugar un partido?</p>
                        <Link href="/dashboard/reservations/new" className="btn btn-primary">
                            Reservar Pista Ahora
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
