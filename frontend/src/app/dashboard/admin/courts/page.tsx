'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api'; // Necesitamos acceso a admin courts si existe, o usar courtsService filtrado

// Importamos el servicio
import { courtsService } from '@/services';

export default function AdminCourtsPage() {
    const [courts, setCourts] = useState<any[]>([]);

    useEffect(() => {
        loadCourts();
    }, []);

    const loadCourts = async () => {
        // Para admin queremos ver incluso las inactivas, pasamos true
        const data = await courtsService.getAll(true);
        setCourts(data);
    };

    const toggleCourtStatus = async (court: any) => {
        // Si tuviéramos endpoint para toggle, lo usaríamos aquí.
        // Como ejemplo, imaginamos un PATCH /courts/:id
        /*
        await api.patch(`/courts/${court.id}`, { isActive: !court.isActive });
        loadCourts();
        */
        alert('Funcionalidad de editar estado de pista pendiente de implementar en backend (endpoint específico)');
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Gestión de Pistas</h1>

                <div className="grid gap-4">
                    {courts.map((court) => (
                        <div key={court.id} className="card flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold">{court.name}</h3>
                                <p className="text-gray-500">{court.description}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${court.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                    {court.isActive ? 'Activa' : 'Inactiva'}
                                </span>
                                {/* 
                <button 
                  onClick={() => toggleCourtStatus(court)}
                  className="btn btn-outline btn-sm"
                >
                  {court.isActive ? 'Desactivar' : 'Activar'}
                </button>
                */}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
