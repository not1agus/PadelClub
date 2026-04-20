'use client';

import { useEffect, useState } from 'react';
import { rankingService, categoriesService } from '@/services';
import { useAuthStore } from '@/store/authStore';

export default function RankingPage() {
    const { user } = useAuthStore();
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [viewMode, setViewMode] = useState<'individual' | 'pairs'>('individual');

    const [ranking, setRanking] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            loadRanking(selectedCategory, viewMode);
        }
    }, [selectedCategory, viewMode]);

    const loadCategories = async () => {
        try {
            const cats = await categoriesService.getAll();
            setCategories(cats);
            if (cats.length > 0) {
                if (user?.categories && user.categories.length > 0) {
                    setSelectedCategory(user.categories[0].category.id);
                } else {
                    setSelectedCategory(cats[0].id);
                }
            }
        } catch (error) {
            console.error('Error cargando categorías', error);
        }
    };

    const loadRanking = async (categoryId: string, mode: 'individual' | 'pairs') => {
        setLoading(true);
        setRanking([]);
        try {
            if (mode === 'individual') {
                const data = await rankingService.getByCategory(categoryId);
                setRanking(data.rankings);
            } else {
                const data = await rankingService.getPairsRanking(categoryId); // Esta función debe existir en frontend service
                setRanking(data);
            }
        } catch (error) {
            console.error('Error cargando ranking', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <h1 className="text-3xl font-bold text-gray-900">🏆 Ranking del Club</h1>

                    {/* Toggle View Mode */}
                    <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 flex">
                        <button
                            onClick={() => setViewMode('individual')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'individual' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            Individual
                        </button>
                        <button
                            onClick={() => setViewMode('pairs')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'pairs' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            Parejas
                        </button>
                    </div>
                </div>

                {/* Filtro de Categorías */}
                <div className="flex flex-wrap gap-2 mb-8 justify-center md:justify-start">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${selectedCategory === cat.id
                                ? 'bg-primary text-white border-primary shadow-md transform scale-105'
                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Tabla de Ranking */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 text-left border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs tracking-wider w-16">#</th>
                                    <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs tracking-wider">
                                        {viewMode === 'individual' ? 'Jugador' : 'Pareja'}
                                    </th>
                                    <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs tracking-wider text-center">Pts</th>
                                    <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs tracking-wider text-center">G</th>
                                    <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs tracking-wider text-center">P</th>
                                    <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs tracking-wider text-center w-24">% Win</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded w-8"></div></td>
                                            <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded w-48"></div></td>
                                            <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded w-12 mx-auto"></div></td>
                                            <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded w-12 mx-auto"></div></td>
                                            <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded w-12 mx-auto"></div></td>
                                            <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded w-16 mx-auto"></div></td>
                                        </tr>
                                    ))
                                ) : ranking.length > 0 ? (
                                    ranking.map((entry, index) => {
                                        // Normalizar datos entre individual y parejas
                                        const name = viewMode === 'individual'
                                            ? entry.user.name
                                            : `${entry.player1.name} & ${entry.player2.name}`;

                                        const isMyEntry = viewMode === 'individual'
                                            ? (user?.id === entry.user.id)
                                            : (user?.id === entry.player1.id || user?.id === entry.player2.id);

                                        const totalMatches = entry.matchesWon + entry.matchesLost;
                                        const winRate = totalMatches > 0 ? Math.round((entry.matchesWon / totalMatches) * 100) : 0;

                                        return (
                                            <tr
                                                key={index}
                                                className={`hover:bg-gray-50 transition-colors ${isMyEntry ? 'bg-blue-50/50' : ''}`}
                                            >
                                                <td className="px-6 py-4">
                                                    <span className={`
                                                    inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm
                                                    ${index === 0 ? 'bg-yellow-100 text-yellow-700 ring-4 ring-yellow-50' : ''}
                                                    ${index === 1 ? 'bg-gray-100 text-gray-700 ring-4 ring-gray-50' : ''}
                                                    ${index === 2 ? 'bg-orange-100 text-orange-800 ring-4 ring-orange-50' : ''}
                                                    ${index > 2 ? 'text-gray-400' : ''}
                                                `}>
                                                        {index + 1}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`font-bold text-base ${isMyEntry ? 'text-primary' : 'text-gray-900'}`}>
                                                            {name}
                                                        </div>
                                                        {isMyEntry && (
                                                            <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Tú</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-lg font-bold">
                                                        {entry.points}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center text-green-600 font-bold">
                                                    {entry.matchesWon}
                                                </td>
                                                <td className="px-6 py-4 text-center text-red-500 font-bold">
                                                    {entry.matchesLost}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="w-16 mx-auto bg-gray-100 rounded-full h-1.5 mb-1 overflow-hidden">
                                                        <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${winRate}%` }}></div>
                                                    </div>
                                                    <span className="text-xs text-gray-500 font-medium">{winRate}%</span>
                                                </td>
                                            </tr>
                                        )
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <div className="text-4xl mb-4">😶‍🌫️</div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-1">Aún no hay datos</h3>
                                            <p className="text-gray-500">Sé el primero en jugar un partido de ranking en esta categoría.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
