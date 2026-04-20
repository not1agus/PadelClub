'use client';

import { useEffect, useState } from 'react';
import { adminService, courtsService } from '@/services';
import { format } from 'date-fns';

export default function AdminSchedulesPage() {
    const [blockedSchedules, setBlockedSchedules] = useState<any[]>([]);
    const [courts, setCourts] = useState<any[]>([]);

    // Form estados
    const [courtId, setCourtId] = useState('');
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [schedules, courtsData] = await Promise.all([
            adminService.getBlockedSchedules(),
            courtsService.getAll()
        ]);
        setBlockedSchedules(schedules);
        setCourts(courtsData);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!date || !startTime || !endTime) {
                alert('Completa la fecha y horas');
                return;
            }

            await adminService.createBlockedSchedule({
                courtId: courtId || undefined, // undefined para todas
                startTime: new Date(`${date}T${startTime}`).toISOString(),
                endTime: new Date(`${date}T${endTime}`).toISOString(),
                reason
            });

            alert('Bloqueo creado');
            loadData();
            setReason('');
        } catch (error) {
            alert('Error creando bloqueo');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Eliminar este bloqueo?')) return;
        try {
            await adminService.removeBlockedSchedule(id);
            loadData();
        } catch (error) {
            alert('Error eliminando');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Bloqueo de Horarios</h1>

                {/* Formulario */}
                <div className="card mb-8">
                    <h2 className="text-xl font-bold mb-4">Nuevo Bloqueo</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Pista (Opcional - dejar vacío para todas)</label>
                                <select
                                    className="input"
                                    value={courtId}
                                    onChange={e => setCourtId(e.target.value)}
                                >
                                    <option value="">Todas las pistas</option>
                                    {courts.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="label">Motivo</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Mantenimiento, Torneo..."
                                    value={reason}
                                    onChange={e => setReason(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="label">Fecha</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="label">Hora Inicio</label>
                                    <input
                                        type="time"
                                        className="input"
                                        value={startTime}
                                        onChange={e => setStartTime(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="label">Hora Fin</label>
                                    <input
                                        type="time"
                                        className="input"
                                        value={endTime}
                                        onChange={e => setEndTime(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary w-full">
                            Bloquear Horario
                        </button>
                    </form>
                </div>

                {/* Lista */}
                <div className="card">
                    <h2 className="text-xl font-bold mb-4">Horarios Bloqueados Activos</h2>
                    {blockedSchedules.length === 0 ? (
                        <p className="text-gray-500">No hay bloqueos activos.</p>
                    ) : (
                        <ul className="divide-y">
                            {blockedSchedules.map(bs => (
                                <li key={bs.id} className="py-4 flex justify-between items-center">
                                    <div>
                                        <div className="font-bold">
                                            {bs.court ? bs.court.name : 'TODAS LAS PISTAS'}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            {new Date(bs.startTime).toLocaleString()} - {new Date(bs.endTime).toLocaleTimeString()}
                                        </div>
                                        {bs.reason && <div className="text-sm text-yellow-700 bg-yellow-50 inline-block px-2 rounded mt-1">{bs.reason}</div>}
                                    </div>
                                    <button
                                        onClick={() => handleDelete(bs.id)}
                                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                                    >
                                        Eliminar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
