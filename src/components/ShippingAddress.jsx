export default function ShippingAddress({ address }) {
    if (!address) return <p className="text-zinc-400">Dirección de envío no disponible.</p>;

    return (
        <address className="space-y-1 break-words not-italic">
            <p className="font-medium">{address.customerName}</p>
            <p>{address.address}</p>
            <p>{address.postalCode} {address.city}, {address.country}</p>
            {address.customerEmail && <p><a className="text-blue-400 hover:underline" href={`mailto:${address.customerEmail}`}>{address.customerEmail}</a></p>}
            {address.phoneNumber && <p>{address.phoneNumber}</p>}
        </address>
    );
}
