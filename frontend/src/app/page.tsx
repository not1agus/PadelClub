import Link from 'next/link';

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
            {/* Navbar */}
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <h1 className="text-2xl font-bold text-primary">🎾 Padel Club</h1>
                        </div>
                        <div className="flex gap-4">
                            <Link href="/login" className="btn btn-outline">
                                Iniciar Sesión
                            </Link>
                            <Link href="/register" className="btn btn-primary">
                                Registrarse
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center">
                    <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                        Bienvenido a <span className="text-primary">Padel Club</span>
                    </h1>
                    <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
                        Sistema completo de gestión para clubes de pádel. Reserva pistas, participa en el ranking y conecta con otros jugadores.
                    </p>

                    <div className="flex justify-center gap-6 mb-16">
                        <Link href="/register" className="btn btn-primary text-lg px-8 py-3">
                            Comenzar Ahora
                        </Link>
                        <Link href="/login" className="btn-outline btn text-lg px-8 py-3">
                            Ya tengo cuenta
                        </Link>
                    </div>
                </div>

                {/* Features */}
                <div className="grid md:grid-cols-3 gap-8 mt-20">
                    <div className="card text-center">
                        <div className="text-4xl mb-4">📅</div>
                        <h3 className="text-xl font-bold mb-2">Reserva de Pistas</h3>
                        <p className="text-gray-600">
                            Reserva tus pistas favoritas de forma rápida y sencilla. Sistema inteligente que evita conflictos de horarios.
                        </p>
                    </div>

                    <div className="card text-center">
                        <div className="text-4xl mb-4">🏆</div>
                        <h3 className="text-xl font-bold mb-2">Sistema de Ranking</h3>
                        <p className="text-gray-600">
                            Compite en diferentes categorías y sube en el ranking. Sistema justo con aprobación manual de partidos.
                        </p>
                    </div>

                    <div className="card text-center">
                        <div className="text-4xl mb-4">👥</div>
                        <h3 className="text-xl font-bold mb-2">Comunidad</h3>
                        <p className="text-gray-600">
                            Conecta con otros jugadores, organiza partidos y mantente al día con las novedades del club.
                        </p>
                    </div>
                </div>

                {/* Categories Section */}
                <div className="mt-20">
                    <h2 className="text-3xl font-bold text-center mb-10">Nuestras Categorías</h2>
                    <div className="grid md:grid-cols-5 gap-4">
                        {['Principiante', 'Aficionados', 'Cuarta', 'Tercera', 'Open'].map((category, index) => (
                            <div key={category} className="card text-center bg-gradient-to-br from-primary-50 to-primary-100">
                                <div className="text-2xl font-bold text-primary mb-2">Nivel {index + 1}</div>
                                <div className="font-medium">{category}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p>&copy; 2024 Padel Club. Sistema completo de gestión para clubes de pádel.</p>
                </div>
            </footer>
        </div>
    );
}
