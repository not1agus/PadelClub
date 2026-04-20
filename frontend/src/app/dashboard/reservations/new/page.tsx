'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { courtsService, reservationsService, categoriesService, usersService, matchesService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { format, addDays, isBefore } from 'date-fns';
import Link from 'next/link';

export default function NewReservationPage() {
    const router = useRouter();
    const { user } = useAuthStore();

    // Data State
    const [courts, setCourts] = useState<any[]>([]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [blockedSchedules, setBlockedSchedules] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);

    // Form State
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedTime, setSelectedTime] = useState('');
    const [isForRanking, setIsForRanking] = useState(false);

    // Match Configuration State
    const [selectedCategory, setSelectedCategory] = useState('');
    const [partner, setPartner] = useState<any>(null);
    const [rival1, setRival1] = useState<any>(null);
    const [rival2, setRival2] = useState<any>(null);

    // UI State
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [activeSearchField, setActiveSearchField] = useState<string | null>(null); // 'partner', 'rival1', 'rival2'

    const timeSlots = [
        '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30', '21:00', '22:30'
    ];

    useEffect(() => {
        loadInitialData();
    }, []);

    useEffect(() => {
        loadAvailability();
    }, [selectedDate]);

    // Search Effect
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length >= 2) {
                try {
                    const results = await usersService.search(searchQuery);
                    // Filter out already selected players and self
                    const selectedIds = [
                        user?.id,
                        partner?.id,
                        rival1?.id,
                        rival2?.id
                    ].filter(Boolean);

                    setSearchResults(results.filter((r: any) => !selectedIds.includes(r.id)));
                } catch (error) {
                    console.error(error);
                }
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, partner, rival1, rival2, user]);

    const loadInitialData = async () => {
        try {
            const cats = await categoriesService.getAll();
            setCategories(cats);
        } catch (error) {
            console.error('Error loading categories', error);
        }
    };

    const loadAvailability = async () => {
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
                setReservations(Array.isArray(availabilityData) ? availabilityData : []);
                setBlockedSchedules([]);
            }
        } catch (error) {
            console.error('Error loading data', error);
        } finally {
            setLoading(false);
        }
    };

    const isCourtBlocked = (courtId: string, time: Date) => {
        return blockedSchedules.some((block: any) => {
            const start = new Date(block.startTime);
            const end = new Date(block.endTime);
            const appliesToCourt = block.courtId === null || block.courtId === courtId;
            const isInTimeRange = time >= start && time < end;
            return appliesToCourt && isInTimeRange;
        });
    };

    const getSlotStatus = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        const slotDate = new Date(selectedDate);
        slotDate.setHours(hours, minutes, 0, 0);

        if (isBefore(slotDate, new Date())) {
            return { available: false, reason: 'past', freeCount: 0 };
        }

        const reservedCourtIds = reservations
            .filter((r: any) => {
                const rTime = new Date(r.startTime);
                return rTime.getHours() === hours && rTime.getMinutes() === minutes;
            })
            .map((r: any) => r.courtId);

        let freeCount = 0;
        courts.filter(c => c.isActive).forEach(court => {
            if (reservedCourtIds.includes(court.id)) return;
            if (isCourtBlocked(court.id, slotDate)) return;
            freeCount++;
        });

        if (freeCount <= 0) return { available: false, reason: 'full', freeCount: 0 };
        return { available: true, freeCount };
    };

    const getAvailableCourtId = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        const slotDate = new Date(selectedDate);
        slotDate.setHours(hours, minutes, 0, 0);

        const reservedCourtIds = reservations
            .filter((r: any) => {
                const rTime = new Date(r.startTime);
                return rTime.getHours() === hours && rTime.getMinutes() === minutes;
            })
            .map((r: any) => r.courtId);

        const freeCourt = courts.find(court => {
            if (!court.isActive) return false;
            if (reservedCourtIds.includes(court.id)) return false;
            if (isCourtBlocked(court.id, slotDate)) return false;
            return true;
        });

        return freeCourt ? freeCourt.id : null;
    };

    const handleSelectPlayer = (player: any) => {
        if (activeSearchField === 'partner') setPartner(player);
        if (activeSearchField === 'rival1') setRival1(player);
        if (activeSearchField === 'rival2') setRival2(player);

        setSearchQuery('');
        setSearchResults([]);
        setActiveSearchField(null);
    };

    const handleReservation = async () => {
        if (!selectedDate || !selectedTime) {
            alert('Selecciona fecha y hora');
            return;
        }

        if (isForRanking) {
            if (!selectedCategory || !partner || !rival1 || !rival2) {
                alert('Para partidos de ranking debes completar todos los campos (Categoría y 4 Jugadores)');
                return;
            }
        }

        const courtId = getAvailableCourtId(selectedTime);
        if (!courtId) {
            alert('Lo sentimos, ya no hay pistas disponibles.');
            loadAvailability();
            return;
        }

        setSubmitting(true);
        try {
            const startTime = new Date(`${selectedDate}T${selectedTime}`).toISOString();

            // 1. Crear Reserva
            const reservation = await reservationsService.create({
                courtId,
                startTime,
                isForRanking,
            });

            // 2. Si es Ranking, crear Match
            if (isForRanking) {
                try {
                    await matchesService.create({
                        reservationId: reservation.id,
                        categoryId: selectedCategory,
                        playerIds: [user?.id, partner.id, rival1.id, rival2.id],
                        teams: [1, 1, 2, 2], // Equipo 1 (Yo+Partner) vs Equipo 2 (Rivales)
                    });
                    alert('¡Reserva y Partido de Ranking confirmados exitosamente! 🏆');
                } catch (matchError: any) {
                    console.error(matchError);
                    // FALLBACK: Si falla el match (ej: nivel incorrecto), mantenemos la reserva pero avisamos
                    alert(`⚠️ ATENCIÓN: La reserva se ha creado correctamente, pero NO se ha podido registrar como Partido de Ranking.\n\nMotivo: ${matchError.response?.data?.message || 'Error de validación del partido'}.\n\nTu reserva sigue activa como un partido amistoso normal.`);
                }
            } else {
                alert('¡Reserva confirmada exitosamente! 🎾');
            }

            router.push('/dashboard/reservations');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error al crear la reserva');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 pb-32">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Nueva Reserva</h1>
                    <Link href="/dashboard" className="text-gray-600 hover:text-primary font-medium">← Inicio</Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">

                        {/* 1. FECHA */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">1. Elige el día</label>
                            <input
                                type="date"
                                className="w-full text-lg p-3 border-2 border-gray-200 rounded-xl"
                                value={selectedDate}
                                min={new Date().toISOString().split('T')[0]}
                                max={addDays(new Date(), 14).toISOString().split('T')[0]}
                                onChange={(e) => {
                                    setSelectedDate(e.target.value);
                                    setSelectedTime('');
                                }}
                            />
                        </div>

                        {/* 2. HORA */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <label className="block text-sm font-bold text-gray-700 mb-4 uppercase">2. Elige Horario</label>
                            {loading ? (
                                <div className="py-8 text-center text-gray-400">Cargando disponibilidad...</div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {timeSlots.map((time) => {
                                        const status = getSlotStatus(time);
                                        return (
                                            <button
                                                key={time}
                                                onClick={() => setSelectedTime(time)}
                                                disabled={!status.available}
                                                className={`
                          py-3 px-2 rounded-xl text-center transition-all relative
                          ${!status.available
                                                        ? 'bg-gray-50 text-gray-300 cursor-not-allowed'
                                                        : selectedTime === time
                                                            ? 'bg-primary text-white shadow-lg scale-105 font-bold'
                                                            : 'bg-white text-gray-700 border-2 border-gray-100 hover:border-primary'
                                                    }
                        `}
                                            >
                                                <span className="text-lg block">{time}</span>
                                                {status.available ? (
                                                    <span className={`text-[10px] font-bold block ${selectedTime === time ? 'text-white' : 'text-green-600'}`}>
                                                        {status.freeCount === 1 ? '¡Última!' : `${status.freeCount} libres`}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] block mt-1">Completo</span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* 3. TIPO DE PARTIDO */}
                        <div className={`p-5 rounded-2xl border transition-all ${isForRanking ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200'}`}>
                            <div className="flex items-start gap-4">
                                <input
                                    type="checkbox"
                                    id="ranking"
                                    checked={isForRanking}
                                    onChange={(e) => setIsForRanking(e.target.checked)}
                                    className="w-6 h-6 text-primary mt-1 focus:ring-primary border-gray-300 rounded"
                                />
                                <label htmlFor="ranking" className="cursor-pointer flex-1">
                                    <span className="block font-bold text-gray-900 text-lg">Partido de Ranking 🏆</span>
                                    <span className="block text-gray-600 text-sm mt-1">
                                        Marca esta opción para jugar un partido oficial. Necesitarás indicar los 4 jugadores.
                                    </span>
                                </label>
                            </div>

                            {/* CONFIGURACIÓN RANKING */}
                            {isForRanking && (
                                <div className="mt-6 space-y-4 border-t border-yellow-200 pt-4 animate-fade-in">

                                    {/* Categoría */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Categoría del Partido</label>
                                        <select
                                            className="w-full p-3 border rounded-xl bg-white"
                                            value={selectedCategory}
                                            onChange={(e) => setSelectedCategory(e.target.value)}
                                        >
                                            <option value="">Selecciona una categoría...</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name} (Nivel {cat.level})</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Equipos */}
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {/* Equipo 1 */}
                                        <div className="bg-white p-4 rounded-xl border border-dashed border-gray-300">
                                            <h4 className="font-bold text-primary mb-3 text-center">Tu Equipo (Equipo 1)</h4>
                                            <div className="space-y-3">
                                                <div className="p-2 bg-gray-50 rounded-lg flex items-center gap-2">
                                                    <span className="text-xl">👤</span>
                                                    <span className="font-medium text-sm truncate">{user?.name} (Tú)</span>
                                                </div>

                                                {/* Partner Input */}
                                                <div className="relative">
                                                    {partner ? (
                                                        <div className="p-2 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                                                            <span className="font-medium text-green-800 text-sm truncate">🤝 {partner.name}</span>
                                                            <button onClick={() => setPartner(null)} className="text-gray-400 hover:text-red-500">✕</button>
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <input
                                                                placeholder="Buscar pareja..."
                                                                className="w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary"
                                                                value={activeSearchField === 'partner' ? searchQuery : ''}
                                                                onFocus={() => { setActiveSearchField('partner'); setSearchQuery(''); }}
                                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                            />
                                                            {activeSearchField === 'partner' && searchResults.length > 0 && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border rounded-xl shadow-xl max-h-40 overflow-y-auto">
                                                                    {searchResults.map(r => (
                                                                        <div key={r.id} onClick={() => handleSelectPlayer(r)} className="p-2 hover:bg-gray-50 cursor-pointer text-sm">
                                                                            {r.name} <span className="text-gray-400 text-xs">({r.email})</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Equipo 2 */}
                                        <div className="bg-white p-4 rounded-xl border border-dashed border-gray-300">
                                            <h4 className="font-bold text-red-500 mb-3 text-center">Rivales (Equipo 2)</h4>
                                            <div className="space-y-3">
                                                {['rival1', 'rival2'].map((field) => {
                                                    const isR1 = field === 'rival1';
                                                    const player = isR1 ? rival1 : rival2;
                                                    const setPlayer = isR1 ? setRival1 : setRival2;

                                                    return (
                                                        <div key={field} className="relative">
                                                            {player ? (
                                                                <div className="p-2 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
                                                                    <span className="font-medium text-red-800 text-sm truncate">⚔️ {player.name}</span>
                                                                    <button onClick={() => setPlayer(null)} className="text-gray-400 hover:text-red-500">✕</button>
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <input
                                                                        placeholder={`Buscar Rival ${isR1 ? '1' : '2'}...`}
                                                                        className="w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary"
                                                                        value={activeSearchField === field ? searchQuery : ''}
                                                                        onFocus={() => { setActiveSearchField(field); setSearchQuery(''); }}
                                                                        onChange={(e) => setSearchQuery(e.target.value)}
                                                                    />
                                                                    {activeSearchField === field && searchResults.length > 0 && (
                                                                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-xl shadow-xl max-h-40 overflow-y-auto">
                                                                            {searchResults.map(r => (
                                                                                <div key={r.id} onClick={() => handleSelectPlayer(r)} className="p-2 hover:bg-gray-50 cursor-pointer text-sm">
                                                                                    {r.name}
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleReservation}
                            disabled={submitting || !selectedTime}
                            className={`
                w-full py-4 text-xl font-bold rounded-2xl shadow-xl transition-all
                ${!selectedTime
                                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'bg-primary text-white hover:bg-primary-600 hover:shadow-2xl hover:-translate-y-1'
                                }
              `}
                        >
                            {submitting ? 'Procesando...' : selectedTime ?
                                (isForRanking ? 'Confirmar Partido Ranking' : 'Confirmar Reserva')
                                : 'Selecciona fecha y hora'}
                        </button>
                    </div>

                    {/* info Panel */}
                    <div className="hidden lg:block space-y-6">
                        <div className="bg-primary-900 text-white p-6 rounded-3xl">
                            <h3 className="font-bold text-lg mb-4">Resumen</h3>
                            <div className="space-y-3 text-sm opacity-90">
                                <p>📅 Fecha: {format(new Date(selectedDate), 'dd/MM/yyyy')}</p>
                                <p>⏰ Hora: {selectedTime || '-'}</p>
                                <p>🏟️ Pista: Automática</p>
                                <p>🏆 Tipo: {isForRanking ? 'Ranking' : 'Amistoso'}</p>
                                {isForRanking && (
                                    <div className="pt-3 border-t border-primary-700 mt-3">
                                        <p className="font-bold mb-1">Jugadores:</p>
                                        <ul className="text-xs space-y-1">
                                            <li>• {user?.name} (Tú)</li>
                                            <li>• {partner?.name || '?'}</li>
                                            <li>• {rival1?.name || '?'}</li>
                                            <li>• {rival2?.name || '?'}</li>
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
