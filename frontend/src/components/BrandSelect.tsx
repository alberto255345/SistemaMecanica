import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Brand } from '../types';
import { apiClient } from '../api/client';
import { SearchSelect } from './SearchSelect';

interface BrandSelectProps {
  value?: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  className?: string;
}

export function BrandSelect({ value, onChange, disabled, className }: BrandSelectProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: brands = [], isLoading } = useQuery({
    queryKey: ['brands', searchQuery],
    queryFn: () => {
      const params = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
      return apiClient.get<Brand[]>(`/workshop/api/brands${params}`).then((res: any) => res.data);
    },
    enabled: true,
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <SearchSelect
      options={brands}
      value={value}
      onChange={onChange}
      onSearch={handleSearch}
      placeholder="Selecione uma marca..."
      disabled={disabled}
      className={className}
      loading={isLoading}
    />
  );
}
