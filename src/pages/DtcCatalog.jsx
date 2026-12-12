import { useState } from 'react';
import { dtcApi } from '../services/api';
import { useAdminResource } from '../hooks/useAdminResource';

const manualFields = [
    ['section', 'Sección', 250],
    ['chapterPages', 'Páginas del capítulo', 100],
    ['pdfPages', 'Páginas del PDF', 100],
];

const checkFields = [
    ['title', 'Título', 200],
    ['instruction', 'Instrucción', 1500],
    ['expected', 'Resultado esperado', 1500],
];

const listFields = [
    ['symptoms', 'Síntomas'],
    ['causes', 'Causas'],
    ['safety', 'Seguridad'],
];

const newEntry = {
    model: 'kawasaki-er6n',
    guide: {
        code: '',
        title: '',
        system: '',
        confidence: 'pending',
        details: null,
        symptoms: [],
        causes: [],
        safety: [],
        checks: [],
        manual: { section: '', chapterPages: '', pdfPages: '' },
    },
};

function Field({ label, multiline = false, ...props }) {
    const Input = multiline ? 'textarea' : 'input';
    return (
        <label className="block space-y-1">
            <span className="text-sm text-zinc-300">{label}</span>
            <Input className="input" {...props} />
        </label>
    );
}

function DtcForm({ entry, editing, onCancel, onSaved }) {
    const [model, setModel] = useState(entry.model);
    const [guide, setGuide] = useState(entry.guide);
    const [lists, setLists] = useState(() => Object.fromEntries(
        listFields.map(([key]) => [key, entry.guide[key].join('\n')]),
    ));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const setField = (field, value) => setGuide((current) => ({ ...current, [field]: value }));

    const save = async (event) => {
        event.preventDefault();
        setError('');
        const guideLists = Object.fromEntries(listFields.map(([key]) => [
            key, lists[key].split('\n').map((line) => line.trim()).filter(Boolean),
        ]));
        if (Object.values(guideLists).some((items) => items.length > 30 || items.some((item) => item.length > 1500))) {
            setError('Cada lista admite hasta 30 elementos de 1500 caracteres.');
            return;
        }

        setSaving(true);
        const payload = { model, guide: { ...guide, ...guideLists } };
        try {
            if (editing) await dtcApi.update(payload);
            else await dtcApi.create(payload);
            onSaved();
        } catch (requestError) {
            const status = requestError.response?.status;
            if (status === 409) setError('Ya existe una guía para ese modelo y código.');
            else if (status === 400) setError('Revisa los campos obligatorios y la longitud de los textos.');
            else if (status === 404) setError('La guía ya no existe en el catálogo.');
            else setError('No se pudo guardar la guía. Puedes volver a intentarlo.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={save} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 space-y-5">
            <h2 className="text-xl font-semibold">{editing ? `Editar ${guide.code}` : 'Nueva guía DTC'}</h2>
            <fieldset disabled={saving} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Modelo" value={model} onChange={(event) => setModel(event.target.value.toLowerCase())}
                        pattern="[a-z0-9][a-z0-9\-]{0,63}" maxLength={64} required readOnly={editing} />
                    <Field label="Código DTC" value={guide.code} onChange={(event) => setField('code', event.target.value.toUpperCase())}
                        pattern="[PBCU][0-9A-F]{4}" maxLength={5} placeholder="P1103" required readOnly={editing} />
                    <Field label="Título" value={guide.title} onChange={(event) => setField('title', event.target.value)}
                        maxLength={200} required />
                    <Field label="Sistema" value={guide.system} onChange={(event) => setField('system', event.target.value)}
                        maxLength={200} required />
                </div>
                <label className="block space-y-1">
                    <span className="text-sm text-zinc-300">Identificación</span>
                    <select className="select" value={guide.confidence} onChange={(event) => setField('confidence', event.target.value)}>
                        <option value="pending">Pendiente</option>
                        <option value="confirmed">Confirmada</option>
                    </select>
                </label>

                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm text-zinc-300">
                        <input type="checkbox" checked={Boolean(guide.details)} onChange={(event) => setField('details',
                            event.target.checked ? { serviceCode: '', confidence: 'MEDIA', evidence: '' } : null)} />
                        Incluir evidencia y código de servicio
                    </label>
                    {guide.details && (
                        <div className="space-y-3">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Código de servicio" value={guide.details.serviceCode} maxLength={40}
                                    onChange={(event) => setField('details', { ...guide.details, serviceCode: event.target.value })} />
                                <label className="block space-y-1">
                                    <span className="text-sm text-zinc-300">Confianza</span>
                                    <select className="select" value={guide.details.confidence}
                                        onChange={(event) => setField('details', { ...guide.details, confidence: event.target.value })}>
                                        <option value="ALTA">Alta</option>
                                        <option value="MEDIA">Media</option>
                                        <option value="BAJA">Baja</option>
                                    </select>
                                </label>
                            </div>
                            <Field label="Evidencia" multiline rows={3} value={guide.details.evidence} maxLength={2000}
                                onChange={(event) => setField('details', { ...guide.details, evidence: event.target.value })} required />
                        </div>
                    )}
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    {listFields.map(([key, label]) => (
                        <Field key={key} label={label} multiline rows={4} value={lists[key]} placeholder="Un elemento por línea"
                            onChange={(event) => setLists({ ...lists, [key]: event.target.value })} />
                    ))}
                </div>

                <section className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="font-semibold">Comprobaciones</h3>
                        <button type="button" className="btn btn-secondary" disabled={guide.checks.length >= 30}
                            onClick={() => setField('checks', [...guide.checks, { title: '', instruction: '', expected: '' }])}>
                            Añadir paso
                        </button>
                    </div>
                    {guide.checks.map((step, index) => (
                        <div key={index} className="space-y-3 rounded-lg border border-zinc-800 p-3">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-sm font-medium">Paso {index + 1}</span>
                                <button type="button" className="text-sm text-red-400"
                                    onClick={() => setField('checks', guide.checks.filter((_, position) => position !== index))}>
                                    Quitar paso
                                </button>
                            </div>
                            {checkFields.map(([key, label, maxLength]) => (
                                <Field key={key} label={label} maxLength={maxLength} multiline={key !== 'title'}
                                    value={step[key]} required onChange={(event) => setField('checks', guide.checks.map(
                                        (check, position) => position === index ? { ...check, [key]: event.target.value } : check,
                                    ))} />
                            ))}
                        </div>
                    ))}
                </section>

                <section className="space-y-3">
                    <h3 className="font-semibold">Manual de taller</h3>
                    <div className="grid gap-4 lg:grid-cols-3">
                        {manualFields.map(([key, label, maxLength]) => (
                            <Field key={key} label={label} maxLength={maxLength} value={guide.manual[key]}
                                onChange={(event) => setField('manual', { ...guide.manual, [key]: event.target.value })} />
                        ))}
                    </div>
                </section>
                {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
                <div className="flex flex-wrap gap-3">
                    <button className="btn btn-primary" type="submit">{saving ? 'Guardando…' : 'Guardar guía'}</button>
                    <button className="btn btn-secondary" type="button" onClick={onCancel}>Cancelar</button>
                </div>
            </fieldset>
        </form>
    );
}

export default function DtcCatalog() {
    const { data, error, loading, reload } = useAdminResource(dtcApi.getAll, 'dtc');
    const [selection, setSelection] = useState(null);
    const [notice, setNotice] = useState('');
    const open = (entry, editing) => {
        setNotice('');
        setSelection({ entry, editing });
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Catálogo DTC</h1>
                <button className="btn btn-primary" disabled={Boolean(selection)} onClick={() => open(newEntry, false)}>Añadir DTC</button>
            </header>
            {notice && <p role="status" className="text-sm text-emerald-400">{notice}</p>}
            {selection && (
                <DtcForm key={selection.editing ? `${selection.entry.model}/${selection.entry.guide.code}` : 'new'}
                    entry={selection.entry} editing={selection.editing} onCancel={() => setSelection(null)}
                    onSaved={() => {
                        setSelection(null);
                        setNotice('Guía guardada.');
                        reload();
                    }} />
            )}
            {loading && <p role="status" className="text-sm text-zinc-400">Cargando catálogo…</p>}
            {error && (
                <div role="alert" className="flex items-center gap-3 text-sm text-red-400">
                    No se pudo cargar el catálogo.
                    <button className="btn btn-secondary" onClick={reload}>Reintentar</button>
                </div>
            )}
            {data?.length === 0 && <p className="text-sm text-zinc-400">El catálogo aún no tiene guías.</p>}
            {data?.length > 0 && (
                <div className="table-container">
                    <table>
                        <thead><tr><th>Código</th><th>Modelo</th><th>Guía</th><th>Identificación</th><th>Acciones</th></tr></thead>
                        <tbody>
                            {data.map((entry) => (
                                <tr key={`${entry.model}/${entry.guide.code}`}>
                                    <td className="font-mono">{entry.guide.code}</td>
                                    <td>{entry.model}</td>
                                    <td>{entry.guide.title}</td>
                                    <td>{entry.guide.confidence === 'confirmed' ? 'Confirmada' : 'Pendiente'}</td>
                                    <td><button className="btn btn-secondary" disabled={Boolean(selection)} onClick={() => open(entry, true)}
                                        aria-label={`Editar ${entry.guide.code} en ${entry.model}`}>Editar</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
