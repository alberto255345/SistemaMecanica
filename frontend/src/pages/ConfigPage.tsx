import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Brand, Model, CreateBrandPayload, UpdateBrandPayload, CreateModelPayload, UpdateModelPayload } from '../types';
import { apiClient } from '../api/client';

export function ConfigPage() {
  const [activeTab, setActiveTab] = useState<'brands' | 'models'>('brands');
  const [showBrandForm, setShowBrandForm] = useState(false);
  const [showModelForm, setShowModelForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [editingModel, setEditingModel] = useState<Model | null>(null);
  const queryClient = useQueryClient();

  // Brands
  const { data: brands = [], isLoading: brandsLoading } = useQuery({
    queryKey: ['brands'],
    queryFn: () => apiClient.get<Brand[]>('/workshop/api/brands').then((res: any) => res.data),
  });

  const createBrandMutation = useMutation({
    mutationFn: (data: CreateBrandPayload) => apiClient.post('/workshop/api/brands', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      setShowBrandForm(false);
    },
  });

  const updateBrandMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateBrandPayload }) => 
      apiClient.put(`/workshop/api/brands/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      setEditingBrand(null);
    },
  });

  const deleteBrandMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/workshop/api/brands/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] });
    },
  });

  // Models
  const { data: models = [], isLoading: modelsLoading } = useQuery({
    queryKey: ['models'],
    queryFn: () => apiClient.get<Model[]>('/workshop/api/models').then((res: any) => res.data),
  });

  const createModelMutation = useMutation({
    mutationFn: (data: CreateModelPayload) => apiClient.post('/workshop/api/models', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] });
      setShowModelForm(false);
    },
  });

  const updateModelMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateModelPayload }) => 
      apiClient.put(`/workshop/api/models/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] });
      setEditingModel(null);
    },
  });

  const deleteModelMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/workshop/api/models/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] });
    },
  });

  const handleCreateBrand = (data: CreateBrandPayload | UpdateBrandPayload) => {
    if ('name' in data && data.name) {
      createBrandMutation.mutate(data as CreateBrandPayload);
    }
  };

  const handleUpdateBrand = (data: CreateBrandPayload | UpdateBrandPayload) => {
    if (editingBrand && 'name' in data) {
      updateBrandMutation.mutate({ id: editingBrand.id, data: data as UpdateBrandPayload });
    }
  };

  const handleDeleteBrand = (id: number) => {
    if (confirm('Tem certeza que deseja excluir esta marca?')) {
      deleteBrandMutation.mutate(id);
    }
  };

  const handleCreateModel = (data: CreateModelPayload | UpdateModelPayload) => {
    if ('name' in data && data.name && 'brandId' in data && data.brandId) {
      createModelMutation.mutate(data as CreateModelPayload);
    }
  };

  const handleUpdateModel = (data: CreateModelPayload | UpdateModelPayload) => {
    if (editingModel && 'name' in data) {
      updateModelMutation.mutate({ id: editingModel.id, data: data as UpdateModelPayload });
    }
  };

  const handleDeleteModel = (id: number) => {
    if (confirm('Tem certeza que deseja excluir este modelo?')) {
      deleteModelMutation.mutate(id);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600">Gerencie marcas e modelos de veículos</p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('brands')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'brands'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Marcas
            </button>
            <button
              onClick={() => setActiveTab('models')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'models'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Modelos
            </button>
          </nav>
        </div>
      </div>

      {/* Brands Tab */}
      {activeTab === 'brands' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Marcas de Veículos</h2>
            <button
              onClick={() => setShowBrandForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Nova Marca
            </button>
          </div>

          {brandsLoading ? (
            <div className="text-center py-8">Carregando...</div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {brands.map((brand: Brand) => (
                  <li key={brand.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {brand.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{brand.name}</div>
                          <div className="text-sm text-gray-500">
                            {brand.active ? 'Ativa' : 'Inativa'}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingBrand(brand)}
                          className="text-blue-600 hover:text-blue-900 text-sm"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteBrand(brand.id)}
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Models Tab */}
      {activeTab === 'models' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Modelos de Veículos</h2>
            <button
              onClick={() => setShowModelForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Novo Modelo
            </button>
          </div>

          {modelsLoading ? (
            <div className="text-center py-8">Carregando...</div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {models.map((model: Model) => (
                  <li key={model.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {model.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{model.name}</div>
                          <div className="text-sm text-gray-500">
                            {model.brand.name} • {model.active ? 'Ativo' : 'Inativo'}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingModel(model)}
                          className="text-blue-600 hover:text-blue-900 text-sm"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteModel(model.id)}
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Brand Form Modal */}
      {showBrandForm && (
        <BrandFormModal
          onClose={() => setShowBrandForm(false)}
          onSubmit={handleCreateBrand}
          isLoading={createBrandMutation.isPending}
        />
      )}

      {/* Edit Brand Modal */}
      {editingBrand && (
        <BrandFormModal
          brand={editingBrand}
          onClose={() => setEditingBrand(null)}
          onSubmit={handleUpdateBrand}
          isLoading={updateBrandMutation.isPending}
        />
      )}

      {/* Model Form Modal */}
      {showModelForm && (
        <ModelFormModal
          onClose={() => setShowModelForm(false)}
          onSubmit={handleCreateModel}
          isLoading={createModelMutation.isPending}
        />
      )}

      {/* Edit Model Modal */}
      {editingModel && (
        <ModelFormModal
          model={editingModel}
          onClose={() => setEditingModel(null)}
          onSubmit={handleUpdateModel}
          isLoading={updateModelMutation.isPending}
        />
      )}
    </div>
  );
}

// Brand Form Modal Component
function BrandFormModal({ 
  brand, 
  onClose, 
  onSubmit, 
  isLoading 
}: { 
  brand?: Brand; 
  onClose: () => void; 
  onSubmit: (data: CreateBrandPayload | UpdateBrandPayload) => void; 
  isLoading: boolean; 
}) {
  const [formData, setFormData] = useState({
    name: brand?.name || '',
    active: brand?.active ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {brand ? 'Editar Marca' : 'Nova Marca'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Marca
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Ativa</span>
              </label>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Model Form Modal Component
function ModelFormModal({ 
  model, 
  onClose, 
  onSubmit, 
  isLoading 
}: { 
  model?: Model; 
  onClose: () => void; 
  onSubmit: (data: CreateModelPayload | UpdateModelPayload) => void; 
  isLoading: boolean; 
}) {
  const [formData, setFormData] = useState({
    name: model?.name || '',
    brandId: model?.brand.id || 0,
    active: model?.active ?? true,
  });

  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: () => apiClient.get<Brand[]>('/workshop/api/brands').then((res: any) => res.data),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {model ? 'Editar Modelo' : 'Novo Modelo'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Modelo
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marca
              </label>
              <select
                value={formData.brandId}
                onChange={(e) => setFormData({ ...formData, brandId: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value={0}>Selecione uma marca</option>
                {brands.map((brand: Brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Ativo</span>
              </label>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
