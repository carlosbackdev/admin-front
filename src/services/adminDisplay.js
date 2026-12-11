export const ORDER_STATUS_LABELS = {
    PENDING: 'Pendiente',
    PAID: 'Pagado',
    PROCESSING: 'En preparación',
    SHIPPED: 'Enviado',
    DELIVERED: 'Entregado',
    CANCELLED: 'Cancelado',
};

export const INQUIRY_SOURCE_LABELS = {
    EARLY_ACCESS: 'Acceso anticipado',
    COMPATIBILITY: 'Compatibilidad',
    CONTACT: 'Formulario de contacto',
};

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
export const formatMoney = amount => amount == null ? '—' : euros.format(amount);
export const formatDate = date => date ? new Date(date).toLocaleDateString('es-ES') : '—';
export const formatDateTime = date => date ? new Date(date).toLocaleString('es-ES') : '—';
