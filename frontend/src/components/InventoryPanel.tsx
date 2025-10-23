import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

import { useCreateProduct, useRecordInventoryMovement } from '../api/hooks';
import type { InventoryMovement, Product, RecordInventoryMovementPayload, Reservation } from '../types';
import { LoadingState } from './LoadingState';

interface InventoryPanelProps {
  products: Product[];
  reservations: Reservation[];
  movements: InventoryMovement[];
  isLoadingProducts: boolean;
  isLoadingReservations: boolean;
  isLoadingMovements: boolean;
  isErrorProducts: boolean;
  isErrorReservations: boolean;
  isErrorMovements: boolean;
}

const statusLabel: Record<Reservation['status'], string> = {
  active: 'Ativa',
  allocated: 'Convertida',
  released: 'Liberada',
  canceled: 'Cancelada'
};

const movementReasonOptions: Array<{ value: InventoryMovement['reason']; label: string }> = [
  { value: 'purchase', label: 'Compra' },
  { value: 'sale', label: 'Venda' },
  { value: 'os', label: 'Ordem de serviço' },
  { value: 'return', label: 'Devolução' },
  { value: 'loss', label: 'Perda/Avaria' },
  { value: 'audit', label: 'Ajuste/Auditoria' },
  { value: 'other', label: 'Outro motivo' }
];

const movementTypeLabel: Record<InventoryMovement['type'], string> = {
  in: 'Entrada',
  out: 'Saída',
  adjust: 'Ajuste'
};

const unitPreset = ['UN', 'PC', 'CX', 'KG', 'LT', 'MT'];

interface ProductFormState {
  sku: string;
  name: string;
  unit: string;
  price: string;
  stock: string;
  minStock: string;
}

interface MovementFormState {
  productId: string;
  type: InventoryMovement['type'];
  reason: InventoryMovement['reason'];
  quantity: string;
  unitPrice: string;
  reference: string;
}

export function InventoryPanel({
  products,
  reservations,
  movements,
  isLoadingProducts,
  isLoadingReservations,
  isLoadingMovements,
  isErrorProducts,
  isErrorReservations,
  isErrorMovements
}: InventoryPanelProps) {
  const createProductMutation = useCreateProduct();
  const recordMovementMutation = useRecordInventoryMovement();

  const [productForm, setProductForm] = useState<ProductFormState>({
    sku: '',
    name: '',
    unit: 'UN',
    price: '',
    stock: '',
    minStock: ''
  });
  const [productFeedback, setProductFeedback] = useState<string | null>(null);
  const [productError, setProductError] = useState<string | null>(null);

  const [movementForm, setMovementForm] = useState<MovementFormState>({
    productId: '',
    type: 'in' as InventoryMovement['type'],
    reason: 'purchase' as InventoryMovement['reason'],
    quantity: '',
    unitPrice: '',
    reference: ''
  });
  const [movementFeedback, setMovementFeedback] = useState<string | null>(null);
  const [movementError, setMovementError] = useState<string | null>(null);

  const [showAllProducts, setShowAllProducts] = useState(false);

  const resolveErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  const resetProductForm = () => {
    setProductForm({ sku: '', name: '', unit: 'UN', price: '', stock: '', minStock: '' });
  };

  const resetMovementForm = () => {
    setMovementForm({
      productId: '',
      type: 'in',
      reason: 'purchase',
      quantity: '',
      unitPrice: '',
      reference: ''
    });
  };

  const handleProductInput = (field: keyof typeof productForm) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;
      setProductForm((prev) => ({ ...prev, [field]: value }));
    };

  const handleMovementInput = (
    field: keyof MovementFormState
  ) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;
      setMovementForm((prev) => {
        const next: MovementFormState = { ...prev };
        switch (field) {
          case 'type':
            next.type = value as InventoryMovement['type'];
            break;
          case 'reason':
            next.reason = value as InventoryMovement['reason'];
            break;
          case 'productId':
            next.productId = value;
            break;
          case 'quantity':
            next.quantity = value;
            break;
          case 'unitPrice':
            next.unitPrice = value;
            break;
          case 'reference':
            next.reference = value;
            break;
        }
        return next;
      });
    };

  const handleCreateProduct = async (event: FormEvent) => {
    event.preventDefault();
    setProductError(null);
    const price = Number(productForm.price.replace(',', '.'));
    const stock = productForm.stock ? Number(productForm.stock.replace(',', '.')) : 0;
    const minStock = productForm.minStock ? Number(productForm.minStock.replace(',', '.')) : undefined;

    if (!productForm.sku.trim() || !productForm.name.trim()) {
      setProductError('Informe SKU e nome do item.');
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setProductError('Informe um preço válido.');
      return;
    }
    if (Number.isNaN(stock) || stock < 0) {
      setProductError('Informe um estoque inicial válido (zero ou maior).');
      return;
    }
    if (minStock !== undefined && minStock < 0) {
      setProductError('Estoque mínimo não pode ser negativo.');
      return;
    }

    try {
      await createProductMutation.mutateAsync({
        sku: productForm.sku.trim(),
        name: productForm.name.trim(),
        unit: productForm.unit.trim().toUpperCase() || 'UN',
        price,
        stock,
        minStock
      });
      setProductFeedback('Produto cadastrado com sucesso!');
      resetProductForm();
    } catch (error) {
      setProductError(resolveErrorMessage(error, 'Não foi possível cadastrar o produto.'));
    }
  };

  const handleRecordMovement = async (event: FormEvent) => {
    event.preventDefault();
    setMovementError(null);

    if (!movementForm.productId) {
      setMovementError('Selecione um produto.');
      return;
    }

    let quantity = Number(movementForm.quantity.replace(',', '.'));
    if (Number.isNaN(quantity) || quantity === 0) {
      setMovementError('Informe uma quantidade válida (diferente de zero).');
      return;
    }

    if (movementForm.type !== 'adjust') {
      quantity = Math.abs(quantity);
    }

    const unitPrice = movementForm.unitPrice
      ? Number(movementForm.unitPrice.replace(',', '.'))
      : undefined;

    try {
      await recordMovementMutation.mutateAsync({
        productId: Number(movementForm.productId),
        type: movementForm.type,
        reason: movementForm.reason as RecordInventoryMovementPayload['reason'],
        quantity,
        unitPrice,
        reference: movementForm.reference.trim() || undefined
      });
      setMovementFeedback('Movimentação registrada com sucesso!');
      resetMovementForm();
    } catch (error) {
      setMovementError(resolveErrorMessage(error, 'Não foi possível registrar a movimentação.'));
    }
  };

  useEffect(() => {
    if (productFeedback) {
      const timeout = window.setTimeout(() => setProductFeedback(null), 4000);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [productFeedback]);

  useEffect(() => {
    if (movementFeedback) {
      const timeout = window.setTimeout(() => setMovementFeedback(null), 4000);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [movementFeedback]);

  const summary = useMemo(() => {
    const totalStock = products.reduce((acc, product) => acc + (product.stock ?? 0), 0);
    const totalValue = products.reduce((acc, product) => acc + (product.stock ?? 0) * (product.price ?? 0), 0);
    const lowStock = products.filter((product) =>
      product.minStock !== null && product.minStock !== undefined && product.stock < (product.minStock ?? 0)
    );

    const activeReservations = reservations.filter((reservation) => reservation.status === 'active');
    const reservedUnits = activeReservations.reduce((acc, reservation) => acc + reservation.quantity, 0);

    return {
      totalSkus: products.length,
      totalStock,
      totalValue,
      lowStockCount: lowStock.length,
      reservedCount: activeReservations.length,
      reservedUnits,
      lowStock
    };
  }, [products, reservations]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => b.stock - a.stock);
  }, [products]);

  const visibleProducts = showAllProducts ? sortedProducts : sortedProducts.slice(0, 8);

  const reservationGroups = useMemo(() => {
    const groups = new Map<string, {
      key: string;
      reference: string;
      referenceType: string;
      totalQuantity: number;
      statuses: Record<Reservation['status'], number>;
      reservations: Reservation[];
      latestDate: string;
    }>();

    reservations.forEach((reservation) => {
      const normalizedRef = reservation.reference?.trim() || `RES-${reservation.id}`;
      const key = `${(reservation.referenceType ?? '').toLowerCase()}|${normalizedRef.toLowerCase()}`;
      const current = groups.get(key) ?? {
        key,
        reference: normalizedRef,
        referenceType: reservation.referenceType ?? 'OS',
        totalQuantity: 0,
        statuses: { active: 0, allocated: 0, released: 0, canceled: 0 },
        reservations: [],
        latestDate: reservation.createdAt
      };

      current.totalQuantity += reservation.quantity;
      current.statuses[reservation.status] = (current.statuses[reservation.status] ?? 0) + 1;
      current.reservations.push(reservation);
      current.latestDate = reservation.createdAt > current.latestDate ? reservation.createdAt : current.latestDate;
      groups.set(key, current);
    });

    return Array.from(groups.values()).sort(
      (a, b) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime()
    );
  }, [reservations]);

  const movementsTimeline = useMemo(() => {
    return movements.map((movement) => ({
      ...movement,
      typeLabel: movementTypeLabel[movement.type] ?? movement.type
    }));
  }, [movements]);

  return (
    <div className="inventory-section" id="inventory">
      <div className="inventory-forms">
        <div className="inventory-panel-card">
          <h3 className="section-title">Cadastrar produto</h3>
          <p className="muted">Registre novos itens e o estoque inicial.</p>
          <form className="inventory-form" onSubmit={handleCreateProduct}>
            <div className="form-grid">
              <label>
                SKU/Código
                <input
                  value={productForm.sku}
                  onChange={handleProductInput('sku')}
                  placeholder="Ex.: KIT-001"
                  required
                />
              </label>
              <label>
                Unidade
                <select value={productForm.unit} onChange={handleProductInput('unit')}>
                  {unitPreset.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Nome do item
              <input
                value={productForm.name}
                onChange={handleProductInput('name')}
                placeholder="Descrição comercial"
                required
              />
            </label>
            <div className="form-grid">
              <label>
                Preço de venda
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.price}
                  onChange={handleProductInput('price')}
                  placeholder="0,00"
                  required
                />
              </label>
              <label>
                Estoque inicial
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.stock}
                  onChange={handleProductInput('stock')}
                  placeholder="0"
                />
              </label>
              <label>
                Estoque mínimo
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.minStock}
                  onChange={handleProductInput('minStock')}
                  placeholder="0"
                />
              </label>
            </div>
            <button type="submit" disabled={createProductMutation.status === 'pending'}>
              {createProductMutation.status === 'pending' ? 'Salvando...' : 'Cadastrar produto'}
            </button>
            {productFeedback && <p className="form-feedback success">{productFeedback}</p>}
            {productError && <p className="form-feedback error">{productError}</p>}
          </form>
        </div>

        <div className="inventory-panel-card">
          <h3 className="section-title">Entrada / saída de estoque</h3>
          <p className="muted">Controle manual de movimentações por produto.</p>
          <form className="inventory-form" onSubmit={handleRecordMovement}>
            <label>
              Produto
              <select value={movementForm.productId} onChange={handleMovementInput('productId')} required>
                <option value="">Selecione um item...</option>
                {products.map((product) => (
                  <option value={product.id} key={product.id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>
                Tipo
                <select value={movementForm.type} onChange={handleMovementInput('type')}>
                  <option value="in">Entrada</option>
                  <option value="out">Saída</option>
                  <option value="adjust">Ajuste</option>
                </select>
              </label>
              <label>
                Motivo
                <select value={movementForm.reason} onChange={handleMovementInput('reason')}>
                  {movementReasonOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-grid">
              <label>
                Quantidade
                <input
                  type="number"
                  step="0.01"
                  value={movementForm.quantity}
                  onChange={handleMovementInput('quantity')}
                  placeholder="0"
                  required
                />
              </label>
              <label>
                Valor unitário (opcional)
                <input
                  type="number"
                  step="0.01"
                  value={movementForm.unitPrice}
                  onChange={handleMovementInput('unitPrice')}
                  placeholder="0,00"
                />
              </label>
            </div>
            <label>
              Referência (OS, NF, pedido...)
              <input
                value={movementForm.reference}
                onChange={handleMovementInput('reference')}
                placeholder="Ex.: OS-1024"
              />
            </label>
            <button type="submit" disabled={recordMovementMutation.status === 'pending' || products.length === 0}>
              {recordMovementMutation.status === 'pending' ? 'Registrando...' : 'Registrar movimentação'}
            </button>
            {movementFeedback && <p className="form-feedback success">{movementFeedback}</p>}
            {movementError && <p className="form-feedback error">{movementError}</p>}
            {products.length === 0 && <p className="form-feedback error">Cadastre um produto antes de lançar movimentações.</p>}
          </form>
        </div>
      </div>

      <div className="metrics">
        <div className="metric-card">
          <h3>SKUs ativos</h3>
          <strong>{summary.totalSkus}</strong>
        </div>
        <div className="metric-card">
          <h3>Saldo físico</h3>
          <strong>{summary.totalStock.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</strong>
          <span className="metric-hint">unidades em estoque</span>
        </div>
        <div className="metric-card">
          <h3>Valor potencial</h3>
          <strong>
            {summary.totalValue.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            })}
          </strong>
        </div>
        <div className="metric-card">
          <h3>Reservas ativas</h3>
          <strong>{summary.reservedCount}</strong>
          <span className="metric-hint">
            {summary.reservedUnits.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} unidades reservadas
          </span>
        </div>
      </div>

      <div className="inventory-panels">
        <LoadingState isLoading={isLoadingProducts} isError={isErrorProducts}>
          <div className="inventory-panel-card">
            <header className="inventory-panel-header">
              <div>
                <h3 className="section-title">Posição de estoque</h3>
                <p className="muted">Ordenado por saldo atual</p>
              </div>
              <button
                type="button"
                className="link-button"
                onClick={() => setShowAllProducts((prev) => !prev)}
              >
                {showAllProducts ? 'Mostrar menos' : 'Ver todos'}
              </button>
            </header>

            <div className="table-wrapper compact">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Código</th>
                    <th>Saldo</th>
                    <th>Mínimo</th>
                    <th>Preço</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProducts.map((product) => {
                    const low = product.minStock !== null && product.minStock !== undefined && product.stock < (product.minStock ?? 0);
                    return (
                      <tr key={product.id} className={low ? 'low-stock-row' : ''}>
                        <td>
                          <strong>{product.name}</strong>
                        </td>
                        <td>{product.sku}</td>
                        <td>
                          {product.stock.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} {product.unit}
                        </td>
                        <td>{product.minStock ? product.minStock.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '--'}</td>
                        <td>{product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {summary.lowStockCount > 0 && !showAllProducts && (
              <p className="muted">
                {summary.lowStockCount} produto(s) abaixo do mínimo. Clique em "Ver todos" para visualizar a lista completa.
              </p>
            )}
          </div>
        </LoadingState>

        <LoadingState isLoading={isLoadingReservations} isError={isErrorReservations}>
          <div className="inventory-panel-card">
            <header className="inventory-panel-header">
              <div>
                <h3 className="section-title">Reservas por referência</h3>
                <p className="muted">Inclui OS vinculadas e outras referências recentes</p>
              </div>
            </header>

            <div className="reservation-groups">
              {reservationGroups.slice(0, 6).map((group) => (
                <div className="reservation-card" key={group.key}>
                  <div className="reservation-header">
                    <strong>{group.reference}</strong>
                    <span className="reservation-type">{group.referenceType?.toUpperCase()}</span>
                  </div>
                  <span className="muted">
                    {group.totalQuantity.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} unidades reservadas
                  </span>
                  <ul className="reservation-products">
                    {group.reservations.slice(0, 3).map((reservation) => (
                      <li key={reservation.id}>
                        <span>{reservation.product?.name ?? `Produto #${reservation.productId}`}</span>
                        <span>
                          {reservation.quantity.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}{' '}
                          {reservation.product?.unit ?? ''}
                        </span>
                        <span className={`reservation-status status-${reservation.status}`}>
                          {statusLabel[reservation.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {group.reservations.length > 3 && (
                    <span className="muted">+{group.reservations.length - 3} itens adicionais nesta reserva</span>
                  )}
                </div>
              ))}

              {reservationGroups.length === 0 && <p className="muted">Nenhuma reserva registrada.</p>}
            </div>
          </div>
        </LoadingState>

        <LoadingState isLoading={isLoadingMovements} isError={isErrorMovements}>
          <div className="inventory-panel-card">
            <h3 className="section-title">Movimentações recentes</h3>
            <div className="timeline">
              {movementsTimeline.slice(0, 8).map((movement) => (
                <div className="timeline-item" key={movement.id}>
                  <span>{new Date(movement.movedAt).toLocaleString('pt-BR')}</span>
                  <strong>
                    {movement.typeLabel} · {movement.quantity.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}{' '}
                    {movement.product?.unit ?? ''}
                  </strong>
                  <span>{movement.product?.name ?? `Produto #${movement.productId}`}</span>
                  <span className="muted">Motivo: {movement.reason}</span>
                  {movement.reference && <span className="muted">Ref: {movement.reference}</span>}
                </div>
              ))}
              {movementsTimeline.length === 0 && <p className="muted">Nenhuma movimentação registrada nos últimos dias.</p>}
            </div>
          </div>
        </LoadingState>
      </div>
    </div>
  );
}
