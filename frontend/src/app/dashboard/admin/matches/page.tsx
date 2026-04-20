'use client';

import { useEffect, useState } from 'react';
import { matchesService } from '@/services';

export default function AdminMatchesPage() {
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPendingMatches();
    }, []);

    const loadPendingMatches = async () => {
        try {
            const data = await matchesService.getPending();
            setMatches(data.matches || []);
        } catch (error) {
            console.error('Error cargando partidos', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id: string) => {
        if (!confirm('¿Aprobar este partido? Esto actualizará el ranking.')) return;
        try {
            await matchesService.approve(id);
            loadPendingMatches();
        } catch (error) {
            alert('Error aprobando partido');
        }
    };

    const handleReject = async (id: string) => {
        const reason = prompt('Motivo del rechazo (opcional):');
        if (reason === null) return;
        try {
            await matchesService.reject(id, reason);
            loadPendingMatches();
        } catch (error) {
            alert('Error rechazando partido');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Aprobación de Partidos</h1>

                {loading ? (
                    <div>Cargando...</div>
                ) : matches.length === 0 ? (
                    <div className="card p-12 text-center text-gray-500">
                        No hay partidos pendientes de aprobación.
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {matches.map((match) => (
                            <div key={match.id} className="card">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                                            {match.category.name}
                                        </span>
                                        <h3 className="text-lg font-bold mt-2">
                                            Reserva: {new Date(match.reservation.startTime).toLocaleDateString()}
                                        </h3>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleApprove(match.id)}
                                            className="btn bg-green-600 text-white hover:bg-green-700 btn-sm"
                                        >
                                            Aprobar
                                        </button>
                                        <button
                                            onClick={() => handleReject(match.id)}
                                            className="btn bg-red-600 text-white hover:bg-red-700 btn-sm"
                                        >
                                            Rechazar
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8 border-t pt-4">
                                    {/* Equipo 1 */}
                                    <div>
                                        <h4 className="font-bold text-gray-700 mb-2">Equipo 1</h4>
                                        <ul className="space-y-1">
                                            {match.players
                                                .filter((p: any) => p.team === 1)
                                                .map((p: any) => (
                                                    <li key={p.id} className="flex items-center gap-2">
                                                        <span>👤 {p.user.name}</span>
                                                    </li>
                                                ))}
                                        </ul>
                                        <div className="mt-2 text-xl font-bold text-primary">
                                            Resultado: {match.team1Score ?? '-'}
                                        </div>
                                    </div>

                                    {/* Equipo 2 */}
                                    <div>
                                        <h4 className="font-bold text-gray-700 mb-2">Equipo 2</h4>
                                        <ul className="space-y-1">
                                            {match.players
                                                .filter((p: any) => p.team === 2)
                                                .map((p: any) => (
                                                    <li key={p.id} className="flex items-center gap-2">
                                                        <span>👤 {p.user.name}</span>
                                                    </li>
                                                ))}
                                        </ul>
                                        <div className="mt-2 text-xl font-bold text-primary">
                                            Resultado: {match.team2Score ?? '-'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
