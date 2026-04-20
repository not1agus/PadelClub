'use client';

import { useEffect, useState } from 'react';
import { reservationsService, courtsService } from '@/services';
import { format } from 'date-fns';
import Link from 'next/link';

export default function AdminDailyViewPage() {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [blockedSchedules, setBlockedSchedules] = useState<any[]>([]);
    const [courts, setCourts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Horarios del club
    const timeSlots = [
        '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30', '21:00', '22:30'
    ];

    useEffect(() => {
        loadData();
    }, [selectedDate]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [courtsData, availabilityData] = await Promise.all([
                courtsService.getAll(),
                reservationsService.getAvailability(selectedDate)
            ]);
            setCourts(courtsData);

            if (availabilityData.reservations) {
                setReservations(availabilityData.reservations);
                setBlockedSchedules(availabilityData.blockedSchedules || []);
            } else {
                // Fallback por si acaso
                setReservations(Array.isArray(availabilityData) ? availabilityData : []);
                setBlockedSchedules([]);
            }
        } catch (error) {
            console.error('Error loading data', error);
        } finally {
            setLoading(false);
        }
    };

    const getSlotData = (courtId: string, time: string) => {
        const [hours, minutes] = time.split(':').map(Number);

        // 1. Buscar reserva exacta
        const reservation = reservations.find(r => {
            const rDate = new Date(r.startTime);
            return r.courtId === courtId &&
                rDate.getHours() === hours &&
                rDate.getMinutes() === minutes;
        });

        if (reservation) return { type: 'reservation', data: reservation };

        // 2. Buscar bloqueo
        // Creamos la fecha exacta de este slot para comparar
        const slotTimeDate = new Date(selectedDate);
        slotTimeDate.setHours(hours, minutes, 0, 0);

        const isBlocked = blockedSchedules.some(b => {
            const start = new Date(b.startTime);
            const end = new Date(b.endTime);

            const appliesToCourt = b.courtId === null || b.courtId === courtId;
            const isInTimeRange = slotTimeDate >= start && slotTimeDate < end;

            return appliesToCourt && isInTimeRange;
        });

        if (isBlocked) return { type: 'blocked' };

        return null;
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Agenda Diaria de Pistas</h1>
                    <Link href="/dashboard/admin" className="text-primary hover:underline">
                        ← Volver al Panel
                    </Link>
                </div>

                {/* Date Selector */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex items-center gap-4">
                    <label className="font-bold text-gray-700">Seleccionar Fecha:</label>
                    <input
                        type="date"
                        className="border p-2 rounded-lg"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-12">Cargando agenda...</div>
                ) : (
                    <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-200">
                        <table className="w-full min-w-[800px]">
                            <thead>
                                <tr className="bg-gray-100 border-b border-gray-200">
                                    <th className="p-4 text-left font-bold text-gray-700 w-32 sticky left-0 bg-gray-100">Horario</th>
                                    {courts.map(court => (
                                        <th key={court.id} className="p-4 text-center font-bold text-gray-700 border-l border-gray-200">
                                            {court.name}
                                            <span className={`block text-[10px] ${court.isActive ? 'text-green-600' : 'text-red-500'}`}>
                                                {court.isActive ? 'Activa' : 'Inactiva'}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {timeSlots.map((time) => (
                                    <tr key={time} className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                                        <td className="p-4 font-bold text-gray-900 sticky left-0 bg-white border-r border-gray-200 shadow-sm">
                                            {time}
                                        </td>
                                        {courts.map(court => {
                                            const slotData = getSlotData(court.id, time);

                                            return (
                                                <td key={`${court.id}-${time}`} className="p-2 border-l border-gray-100 align-top h-24">
                                                    {slotData?.type === 'reservation' ? (
                                                        <div className={`p-3 rounded-lg text-sm h-full flex flex-col justify-between ${slotData.data.isForRanking ? 'bg-yellow-50 border border-yellow-200' : 'bg-primary-50 border border-primary-100'
                                                            }`}>
                                                            <div>
                                                                <span className="font-bold text-gray-900 block truncate" title={slotData.data.user?.name}>
                                                                    {slotData.data.user?.name || 'Usuario'}
                                                                </span>
                                                                {slotData.data.isForRanking && (
                                                                    <span className="text-[10px] font-bold text-yellow-700 bg-yellow-100 px-1 rounded uppercase">Ranking</span>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                {slotData.data.match ? 'Partido Creado' : 'Reserva Simple'}
                                                            </div>
                                                        </div>
                                                    ) : slotData?.type === 'blocked' ? (
                                                        <div className="h-full bg-red-50 border border-red-200 rounded-lg flex flex-col items-center justify-center p-2">
                                                            <span className="text-red-600 font-bold text-xs uppercase tracking-wider">Bloqueado</span>
                                                            <span className="text-[10px] text-red-400 mt-1">Admin</span>
                                                        </div>
                                                    ) : (
                                                        <div className="h-full flex items-center justify-center">
                                                            <span className="text-xs text-gray-300 font-medium">Libre</span>
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
