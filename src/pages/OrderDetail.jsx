import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ordersApi } from '../services/api';
import { formatDateTime, formatMoney, ORDER_STATUS_LABELS } from '../services/adminDisplay';
import { useAdminResource } from '../hooks/useAdminResource';
import ShippingAddress from '../components/ShippingAddress';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';

function OrderShipment({ order, onUpdate }) {
    const [trackingUrl, setTrackingUrl] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const address = order.shippingAddress;

    const run = async (request, failureMessage) => {
        setBusy(true);
        setError('');
        try {
            const { data } = await request();
            onUpdate(data);
        } catch {
            setError(failureMessage);
        } finally {
            setBusy(false);
        }
    };

    const ship = event => {
        event.preventDefault();
        const url = trackingUrl.trim();
        if (!/^https?:\/\//i.test(url)) {
            setError('Introduce un enlace de seguimiento que empiece por https:// o http://.');
            return;
        }
        run(() => ordersApi.updateStatus(order.id, 'SHIPPED', undefined, url),
            'No se pudo confirmar el envío. Recarga el detalle para comprobar el estado del pedido y del aviso.');
    };

    return (
        <Card className="space-y-4">
            <h2>Envío</h2>
            <ShippingAddress address={address} />
            {order.status === 'PROCESSING' && address && (
                <form onSubmit={ship} className="space-y-3">
                    <label className="block text-sm" htmlFor="shipment-url">Enlace de seguimiento</label>
                    <input id="shipment-url" className="input w-full" type="url" maxLength={2048}
                        placeholder="https://…" value={trackingUrl} onChange={event => setTrackingUrl(event.target.value)} required />
                    <p className="text-sm text-zinc-400">
                        El aviso incluirá este enlace y la dirección de entrega. Se enviará a {address.customerEmail}.
                    </p>
                    <Button type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Marcar como enviado y avisar'}</Button>
                </form>
            )}
            {order.trackingUrl && (
                <div className="space-y-2 border-t border-zinc-800 pt-4">
                    <a className="text-blue-400 hover:underline" href={order.trackingUrl} target="_blank" rel="noreferrer">Abrir seguimiento</a>
                    {order.shipmentEmailSentAt ? (
                        <p role="status" className="text-green-400">Aviso enviado el {formatDateTime(order.shipmentEmailSentAt)}.</p>
                    ) : ['SHIPPED', 'DELIVERED'].includes(order.status) && (
                        <>
                            <p role="status" className="text-amber-400">Correo de envío pendiente.</p>
                            <Button variant="secondary" disabled={busy} onClick={() => run(
                                () => ordersApi.retryShipmentEmail(order.id),
                                'No se ha podido confirmar el envío del correo.',
                            )}>{busy ? 'Enviando…' : 'Reintentar correo'}</Button>
                        </>
                    )}
                </div>
            )}
            {error && <p role="alert" className="text-red-400">{error}</p>}
        </Card>
    );
}

function OrderDetailContent({ initialOrder }) {
    const [order, setOrder] = useState(initialOrder);

    return (
        <div className="animate-fade-in">
            <Link className="text-blue-400 hover:underline" to={`/orders?status=${order.status}`}>Volver a pedidos</Link>
            <h1 className="mb-6 mt-3">Pedido #{order.id}</h1>
            <div className="mb-6 grid gap-4 lg:grid-cols-2">
                <Card className="space-y-3">
                    <h2>Datos del pedido</h2>
                    <dl className="space-y-2">
                        <div><dt className="text-zinc-400">Cliente</dt><dd>
                            {order.customer ? (
                                <>
                                    <Link className="text-blue-400 hover:underline" to={`/customers/${order.userId}`}>{order.customer.fullName}</Link>
                                    <p className="break-words">{order.customer.email}</p>
                                </>
                            ) : `Usuario #${order.userId}`}
                        </dd></div>
                        <div><dt className="text-zinc-400">Estado</dt><dd>{ORDER_STATUS_LABELS[order.status]}</dd></div>
                        {order.shippingCost != null && (
                            <div><dt className="text-zinc-400">Gastos de envío</dt><dd>{formatMoney(order.shippingCost)}</dd></div>
                        )}
                        <div><dt className="text-zinc-400">Total</dt><dd>{formatMoney(order.total)}</dd></div>
                        <div><dt className="text-zinc-400">Fecha del pedido</dt><dd>{formatDateTime(order.createdAt)}</dd></div>
                        {order.notes && <div><dt className="text-zinc-400">Notas</dt><dd className="whitespace-pre-wrap">{order.notes}</dd></div>}
                    </dl>
                </Card>
                <OrderShipment order={order} onUpdate={setOrder} />
            </div>
            <Card>
                <h2 className="mb-4">Productos</h2>
                {order.items.length ? (
                    <Table headers={['Producto', 'Variante', 'Cantidad']}>
                        {order.items.map(item => (
                            <tr key={item.id}>
                                <td>{item.name || (item.productId ? `Producto #${item.productId}` : `Artículo #${item.id} · Datos no disponibles`)}</td>
                                <td>{item.variant || '—'}</td>
                                <td>{item.quantity ?? '—'}</td>
                            </tr>
                        ))}
                    </Table>
                ) : <p className="text-zinc-400">No hay productos disponibles para este pedido.</p>}
            </Card>
        </div>
    );
}

export default function OrderDetail() {
    const { id } = useParams();
    const { data, error, loading } = useAdminResource(ordersApi.getById, id);
    if (loading) return <p className="text-zinc-400">Cargando pedido…</p>;
    if (error) return <p role="alert" className="text-red-400">No se ha podido cargar el pedido.</p>;
    return <OrderDetailContent key={id} initialOrder={data} />;
}
