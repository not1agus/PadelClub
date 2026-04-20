'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api'; // Necesitamos llamar a endpoint admin users
import { useAuthStore } from '@/store/authStore';

// Definimos un servicio rápido para admin users aquí si no está en index.ts
const getUsers = async () => {
    const res = await api.get('/users');
    return res.data;
};

const toggleBlockUser = async (id: string, isBlocked: boolean) => {
    const res = await api.patch(`/users/${id}/block`, { isBlocked });
    return res.data;
};

const assignCategory = async (userId: string, categoryId: string) => {
    // La API espera un array de IDs
    const res = await api.patch(`/users/${userId}/categories`, { categoryIds: [categoryId] });
    return res.data;
};

// Servicio para categorias
const getCategories = async () => {
    const res = await api.get('/categories');
    return res.data;
};

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [editingUser, setEditingUser] = useState<any>(null);
    const [selectedCatId, setSelectedCatId] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [usersData, catsData] = await Promise.all([
                getUsers(),
                getCategories()
            ]);
            setUsers(usersData.users);
            setCategories(catsData);
        } catch (error) {
            console.error('Error cargando datos', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBlockToggle = async (user: any) => {
        const action = user.isBlocked ? 'desbloquear' : 'bloquear';
        if (!confirm(`¿Estás seguro de ${action} a ${user.name}?`)) return;

        try {
            await toggleBlockUser(user.id, !user.isBlocked);
            loadData(); // Recargar todo para asegurar consistencia
        } catch (error) {
            alert('Error actualizando usuario');
        }
    };

    const handleEditCategory = (user: any) => {
        setEditingUser(user);
        // Preseleccionar categoría actual si tiene
        if (user.categories && user.categories.length > 0) {
            setSelectedCatId(user.categories[0].categoryId);
        } else {
            setSelectedCatId('');
        }
    };

    const saveCategory = async () => {
        if (!editingUser || !selectedCatId) return;
        try {
            await assignCategory(editingUser.id, selectedCatId);
            setEditingUser(null);
            loadData();
            alert('Categoría actualizada correctamente');
        } catch (error) {
            alert('Error asignando categoría');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Gestión de Usuarios</h1>

                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-6 py-4 font-semibold text-gray-600">Nombre</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600">Email</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600">Rol</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600">Categoría</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600">Estado</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.categories && user.categories.length > 0 ? (
                                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                                                    {user.categories[0].category.name}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-xs italic">Sin categoría</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                                }`}>
                                                {user.isBlocked ? 'Bloqueado' : 'Activo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button
                                                onClick={() => handleEditCategory(user)}
                                                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                            >
                                                Editar Cat.
                                            </button>
                                            {user.role !== 'ADMIN' && (
                                                <button
                                                    onClick={() => handleBlockToggle(user)}
                                                    className={`text-sm font-medium ${user.isBlocked ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'
                                                        }`}
                                                >
                                                    {user.isBlocked ? 'Desbloquear' : 'Bloquear'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Edit Category Modal */}
                {editingUser && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-fade-in">
                            <h3 className="text-xl font-bold mb-4">Editar Categoría de {editingUser.name}</h3>

                            <div className="mb-6">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Selecciona Categoría</label>
                                <select
                                    className="w-full p-3 border rounded-xl"
                                    value={selectedCatId}
                                    onChange={(e) => setSelectedCatId(e.target.value)}
                                >
                                    <option value="">-- Sin categoría --</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name} (Nivel {cat.level})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setEditingUser(null)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={saveCategory}
                                    className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-600"
                                >
                                    Guardar Cambios
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
