export function PinInput({ label, value, onChange, autoFocus }: {
    label: string; value: string; onChange: (v: string) => void; autoFocus?: boolean;
}) {
    return (
        <label className="block">
            <span className="label">{label}</span>
            <input className="input text-center text-2xl tracking-[0.6em]" type="password" inputMode="numeric"
                autoComplete="off" maxLength={4} autoFocus={autoFocus} value={value}
                onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))} />
        </label>
    );
}
