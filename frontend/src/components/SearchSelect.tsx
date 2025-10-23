import Select, { type InputActionMeta, type SingleValue, type StylesConfig } from 'react-select';
import { useMemo, useState } from 'react';

interface SearchSelectOption {
  id: number;
  name: string;
  [key: string]: any;
}

interface SearchSelectProps {
  options: SearchSelectOption[];
  value?: number | null;
  onChange: (value: number | null) => void;
  onSearch?: (query: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  loading?: boolean;
}

type SelectOption = {
  value: number;
  label: string;
  original: SearchSelectOption;
};

const selectStyles: StylesConfig<SelectOption, false> = {
  control: (base, state) => ({
    ...base,
    borderRadius: '0.75rem',
    borderColor: state.isFocused ? '#2563eb' : '#cbd5f5',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(37, 99, 235, 0.2)' : 'none',
    padding: '0 0.15rem',
    minHeight: '42px',
    cursor: state.isDisabled ? 'not-allowed' : 'pointer',
    backgroundColor: state.isDisabled ? '#f1f5f9' : '#ffffff',
    '&:hover': {
      borderColor: state.isFocused ? '#2563eb' : '#94a3b8',
    },
  }),
  placeholder: (base) => ({
    ...base,
    color: '#94a3b8',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#1e293b',
    fontWeight: 500,
  }),
  valueContainer: (base) => ({
    ...base,
    padding: '0.25rem 0.35rem',
  }),
  indicatorSeparator: () => ({
    display: 'none',
  }),
  dropdownIndicator: (base) => ({
    ...base,
    color: '#64748b',
    '&:hover': {
      color: '#1d4ed8',
    },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: '#94a3b8',
    '&:hover': {
      color: '#1d4ed8',
    },
  }),
  menu: (base) => ({
    ...base,
    zIndex: 30,
    borderRadius: '0.75rem',
    overflow: 'hidden',
    boxShadow: '0 18px 25px -20px rgba(15, 23, 42, 0.45)',
  }),
  menuList: (base) => ({
    ...base,
    padding: 0,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#e0f2fe' : state.isFocused ? '#f1f5f9' : '#ffffff',
    color: state.isSelected ? '#1d4ed8' : '#0f172a',
    cursor: 'pointer',
    padding: '0.55rem 0.75rem',
  }),
};

export function SearchSelect({
  options,
  value,
  onChange,
  onSearch,
  placeholder = 'Selecione...',
  disabled = false,
  className = '',
  loading = false,
}: SearchSelectProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const selectOptions = useMemo<SelectOption[]>(
    () =>
      options.map((option) => ({
        value: option.id,
        label: option.name,
        original: option,
      })),
    [options]
  );

  const selectedOption = useMemo(() => {
    if (value === null || value === undefined) {
      return null;
    }
    return selectOptions.find((option) => option.value === value) ?? null;
  }, [selectOptions, value]);

  const handleChange = (selected: SingleValue<SelectOption>) => {
    const nextValue = selected ? selected.value : null;
    onChange(nextValue);
    if (!selected) {
      onSearch?.('');
    }
  };

  const handleInputChange = (newValue: string, actionMeta: InputActionMeta) => {
    if (actionMeta.action === 'input-change') {
      setSearchTerm(newValue);
      onSearch?.(newValue);
    }

    if (actionMeta.action === 'menu-close') {
      setSearchTerm('');
      onSearch?.('');
    }

    if (actionMeta.action === 'input-blur') {
      setSearchTerm('');
    }

    return newValue;
  };

  const noOptionsMessage = () => {
    if (loading) {
      return 'Carregando...';
    }

    return searchTerm ? 'Nenhum resultado encontrado' : 'Nenhuma opção disponível';
  };

  return (
    <div className={`relative ${className}`}>
      <Select<SelectOption, false>
        value={selectedOption}
        onChange={handleChange}
        onInputChange={handleInputChange}
        options={selectOptions}
        isDisabled={disabled}
        placeholder={placeholder}
        isClearable
        isLoading={loading}
        classNamePrefix="search-select"
        styles={selectStyles}
        noOptionsMessage={noOptionsMessage}
        loadingMessage={() => 'Carregando...'}
        menuPlacement="auto"
      />
    </div>
  );
}
