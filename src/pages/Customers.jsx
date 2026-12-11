import { Link, useSearchParams } from 'react-router-dom';
import { customersApi } from '../services/api';
import { formatDate } from '../services/adminDisplay';
import { useAdminResource } from '../hooks/useAdminResource';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';

export default function Customers() {
    const [params, setParams] = useSearchParams();
    const search = params.get('buscar') ?? '';
    const requestedPage = Number(params.get('pagina'));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 0;
    const query = new URLSearchParams({ search, page }).toString();
    const { data, loading, error } = useAdminResource(customersApi.getAll, query);

    const navigateTo = (term, nextPage = 0) => {
        const nextParams = new URLSearchParams();
        if (term) nextParams.set('buscar', term);
        if (nextPage) nextParams.set('pagina', nextPage);
        setParams(nextParams);
    };

    return (
        <div className="animate-fade-in">
            <h1 className="mb-6">Clientes</h1>
            <form key={search} className="mb-6 flex flex-wrap items-end gap-3" onSubmit={event => {
                event.preventDefault();
                navigateTo(new FormData(event.currentTarget).get('search').trim());
            }}>
                <div>
                    <label className="mb-1 block text-sm" htmlFor="customer-search">Nombre o correo</label>
                    <input className="input" type="search" id="customer-search" name="search" maxLength={150} defaultValue={search} />
                </div>
                <Button type="submit">Buscar</Button>
                {search && <Button variant="secondary" type="button" onClick={() => navigateTo('')}>Limpiar</Button>}
            </form>
            <Card>
                {loading && <p className="p-6 text-zinc-400">Cargando clientes…</p>}
                {error && <p role="alert" className="p-6 text-red-400">No se han podido cargar los clientes.</p>}
                {data?.content.length === 0 && <p className="p-6 text-zinc-400">No se han encontrado clientes.</p>}
                {data?.content.length > 0 && (
                    <Table headers={['Nombre', 'Correo', 'Alta', 'Rol']}>
                        {data.content.map(customer => (
                            <tr key={customer.id}>
                                <td><Link className="text-blue-400 hover:underline" to={`/customers/${customer.id}`}>{customer.fullName}</Link></td>
                                <td>{customer.email}</td>
                                <td>{formatDate(customer.createdAt)}</td>
                                <td>{customer.role === 'ADMIN' ? 'Administrador' : 'Cliente'}</td>
                            </tr>
                        ))}
                    </Table>
                )}
                {data && (page > 0 || data.totalPages > 1) && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Button variant="secondary" disabled={page === 0} onClick={() => navigateTo(search, page - 1)}>Anterior</Button>
                        <Button variant="secondary" disabled={data.last} onClick={() => navigateTo(search, page + 1)}>Siguiente</Button>
                        <span className="text-sm text-zinc-400">{data.totalElements} cuentas</span>
                    </div>
                )}
            </Card>
        </div>
    );
}
