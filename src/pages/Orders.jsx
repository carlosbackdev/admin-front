import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ordersApi } from '../services/api';
import { formatDate, formatMoney, ORDER_STATUS_LABELS } from '../services/adminDisplay';
import { useAdminResource } from '../hooks/useAdminResource';
import { Table } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const Orders = () => {
    const [params, setParams] = useSearchParams();
    const requestedStatus = params.get('status');
    const status = Object.hasOwn(ORDER_STATUS_LABELS, requestedStatus) ? requestedStatus : 'PENDING';
    const { data: orders, error, loading, reload } = useAdminResource(ordersApi.getByStatus, status);
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState('');

    const changeOrder = async (action, errorMessage) => {
        setActionError('');
        setBusy(true);
        try {
            await action();
            reload();
        } catch {
            setActionError(errorMessage);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="mb-6">Pedidos</h1>
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2" aria-label="Estado del pedido">
                {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={status === value}
                        onClick={() => { setParams({ status: value }); setActionError(''); }}
                        className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${status === value
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800/50 text-slate-400 hover:text-white'}`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {actionError && <p role="alert" className="mb-4 text-red-400">{actionError}</p>}
            <Card>
                {loading && <p className="p-6 text-zinc-400">Cargando pedidos…</p>}
                {error && <p role="alert" className="p-6 text-red-400">No se han podido cargar los pedidos.</p>}
                {orders?.length === 0 && <p className="p-6 text-zinc-400">No hay pedidos en este estado.</p>}
                {orders?.length > 0 && (
                    <Table headers={['Pedido', 'Cliente', 'Total', 'Fecha', 'Estado', 'Acciones']}>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td><Link className="text-blue-400 hover:underline" to={`/orders/${order.id}`}>#{order.id}</Link></td>
                                <td>
                                    {order.customer ? (
                                        <>
                                            <Link className="text-blue-400 hover:underline" to={`/customers/${order.userId}`}>
                                                {order.customer.fullName}
                                            </Link>
                                            <div className="text-xs text-zinc-400">{order.customer.email}</div>
                                        </>
                                    ) : `Usuario #${order.userId}`}
                                </td>
                                <td className="whitespace-nowrap font-mono">{formatMoney(order.total)}</td>
                                <td>{formatDate(order.createdAt)}</td>
                                <td>{ORDER_STATUS_LABELS[order.status]}</td>
                                <td>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link className="text-blue-400 hover:underline" to={`/orders/${order.id}`}>
                                            {order.status === 'PROCESSING' ? 'Preparar envío' : 'Ver detalle'}
                                        </Link>
                                        {order.status === 'PENDING' && (
                                            <Button variant="secondary" disabled={busy} onClick={() => changeOrder(
                                                () => ordersApi.updateStatus(order.id, 'PAID'),
                                                'No se ha podido marcar el pedido como pagado.',
                                            )}>Marcar pagado</Button>
                                        )}
                                        {order.status === 'PAID' && (
                                            <Button variant="secondary" disabled={busy} onClick={() => changeOrder(
                                                () => ordersApi.updateStatus(order.id, 'PROCESSING'),
                                                'No se ha podido poner el pedido en preparación.',
                                            )}>Poner en preparación</Button>
                                        )}
                                        {['PENDING', 'CANCELLED'].includes(order.status) && (
                                            <Button variant="danger" disabled={busy} onClick={() => {
                                                if (window.confirm(`¿Eliminar el pedido #${order.id}?`)) {
                                                    changeOrder(() => ordersApi.delete(order.id), 'No se ha podido eliminar el pedido.');
                                                }
                                            }}>Eliminar</Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </Table>
                )}
            </Card>
        </div>
    );
};

export default Orders;
