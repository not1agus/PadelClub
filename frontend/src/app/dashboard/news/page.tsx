'use client';

import { useEffect, useState } from 'react';
import { newsService } from '@/services';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function NewsPage() {
    const [news, setNews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadNews();
    }, []);

    const loadNews = async () => {
        try {
            const data = await newsService.getAll();
            setNews(data.news);
        } catch (error) {
            console.error('Error cargando noticias', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Novedades del Club</h1>

                {loading ? (
                    <div className="space-y-6">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="card animate-pulse h-48"></div>
                        ))}
                    </div>
                ) : news.length > 0 ? (
                    <div className="space-y-8">
                        {news.map((item) => (
                            <article key={item.id} className="card hover:shadow-lg transition-shadow">
                                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                                    <span>📅 {format(new Date(item.publishedAt), "d 'de' MMMM, yyyy", { locale: es })}</span>
                                    <span>•</span>
                                    <span>👤 {item.author.name}</span>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">{item.title}</h2>
                                <div className="prose text-gray-600">
                                    {item.content}
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                        <p className="text-gray-500">No hay novedades publicadas aún.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
