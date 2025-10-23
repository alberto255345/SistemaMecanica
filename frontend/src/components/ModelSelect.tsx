import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Model } from '../types';
import { apiClient } from '../api/client';
import { SearchSelect } from './SearchSelect';

interface ModelSelectProps {
  value?: number | null;
  onChange: (value: number | null) => void;
  brandId?: number | null;
  disabled?: boolean;
  className?: string;
}

export function ModelSelect({ value, onChange, brandId, disabled, className }: ModelSelectProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: models = [], isLoading } = useQuery({
    queryKey: ['models', searchQuery, brandId],
    queryFn: () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (brandId) params.append('brandId', brandId.toString());
      
      const queryString = params.toString();
      return apiClient.get<Model[]>(`/workshop/api/models${queryString ? `?${queryString}` : ''}`).then((res: any) => res.data);
    },
    enabled: true,
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  // Reset value when brand changes
  useEffect(() => {
    if (value && models.length > 0) {
      const selectedModel = models.find((model: any) => model.id === value);
      if (selectedModel && selectedModel.brand.id !== brandId) {
        onChange(null);
      }
    }
  }, [brandId, value, models, onChange]);

  return (
    <SearchSelect
      options={models}
      value={value}
      onChange={onChange}
      onSearch={handleSearch}
      placeholder={brandId ? "Selecione um modelo..." : "Primeiro selecione uma marca"}
      disabled={disabled || !brandId}
      className={className}
      loading={isLoading}
    />
  );
}
