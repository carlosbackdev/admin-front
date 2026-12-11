import { Link, useParams } from 'react-router-dom';
import { customersApi } from '../services/api';
import { formatDateTime, formatMoney, INQUIRY_SOURCE_LABELS, ORDER_STATUS_LABELS } from '../services/adminDisplay';
import { useAdminResource } from '../hooks/useAdminResource';
import ShippingAddress from '../components/ShippingAddress';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';

export default function CustomerDetail() {
    const { id } = useParams();
    const { data, error, loading } = useAdminResource(customersApi.getById, id);

    return (
        <div className="animate-fade-in">
            <Link to="/customers" className="text-blue-400 hover:underline">Volver a clientes</Link>
            {loading && <p className="mt-4 text-zinc-400">Cargando ficha…</p>}
            {error && <p role="alert" className="mt-4 text-red-400">No se ha podido cargar la ficha.</p>}
            {data && <CustomerProfile profile={data} />}
        </div>
    );
}

function CustomerProfile({ profile }) {
    const { customer, addresses, orders, inquiries } = profile;
    return (
        <>
            <h1 className="mb-6 mt-3">{customer.fullName}</h1>
            <div className="mb-6 grid gap-4 lg:grid-cols-2">
                <Card className="space-y-3">
                    <h2>Cuenta #{customer.id}</h2>
                    <a className="break-all text-blue-400 hover:underline" href={`mailto:${customer.email}`}>{customer.email}</a>
                    <p className="text-sm text-zinc-400">Alta el {formatDateTime(customer.createdAt)}</p>
                    <p>{customer.role === 'ADMIN' ? 'Administrador' : 'Cliente'}{customer.authProvider && ` · ${customer.authProvider}`}</p>
                </Card>
                <Card className="space-y-3">
                    <h2>Direcciones guardadas</h2>
                    {addresses.length === 0 && <p className="text-zinc-400">Sin direcciones guardadas.</p>}
                    <ul className="divide-y divide-zinc-800">
                        {addresses.map((address, index) => (
                            <li key={index} className="py-3 first:pt-0"><ShippingAddress address={address} /></li>
                        ))}
                    </ul>
                </Card>
            </div>

            <Card className="mb-6">
                <h2 className="mb-4">Historial de pedidos</h2>
                {orders.length ? (
                    <Table headers={['Pedido', 'Fecha', 'Estado', 'Total']}>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td><Link className="text-blue-400 hover:underline" to={`/orders/${order.id}`}>#{order.id}</Link></td>
                                <td>{formatDateTime(order.createdAt)}</td>
                                <td>{ORDER_STATUS_LABELS[order.status]}</td>
                                <td>{formatMoney(order.total)}</td>
                            </tr>
                        ))}
                    </Table>
                ) : <p className="text-zinc-400">Sin pedidos registrados.</p>}
            </Card>

            <Card>
                <h2 className="mb-4">Consultas</h2>
                {inquiries.length === 0 && <p className="text-zinc-400">Sin consultas registradas para este correo.</p>}
                <ul className="divide-y divide-zinc-800">
                    {inquiries.map(inquiry => (
                        <li key={inquiry.id} className="space-y-2 py-4 first:pt-0">
                            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                                <h3 className="font-medium">{INQUIRY_SOURCE_LABELS[inquiry.source] || inquiry.source}</h3>
                                <time className="text-sm text-zinc-400" dateTime={inquiry.createdAt}>{formatDateTime(inquiry.createdAt)}</time>
                            </div>
                            <p className="text-sm text-zinc-400">
                                {inquiry.motorcycleModel}{inquiry.motorcycleYear && ` (${inquiry.motorcycleYear})`}
                                {inquiry.productSlug && ` · ${inquiry.productSlug}`}
                            </p>
                            {inquiry.message && <p className="whitespace-pre-wrap break-words">{inquiry.message}</p>}
                        </li>
                    ))}
                </ul>
            </Card>
        </>
    );
}
