// Alan tanımlarından form üretir; neyin kaydedileceğini sayfanın verdiği onSave belirler.
import { useState } from 'react';
import { ApiError } from '../api.js';
import { ErrorMessage } from './Feedback.jsx';

export default function EditForm({ initial, fields, onSave, label = 'Değişiklikleri kaydet', onCancel }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const change = (name, value) => { setValues((v) => ({ ...v, [name]: value })); setSuccess(false); setError(null); };
  async function submit(event) {
    event.preventDefault();
    setError(null); setSuccess(false);
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      const invalid = form.querySelector('input:invalid, select:invalid, textarea:invalid');
      setError(new ApiError(invalidMessage(invalid), 400));
      invalid?.focus();
      return;
    }
    if (typeof values.name === 'string' && values.name.trim().length < 2) {
      setError(new ApiError('Ad en az 2 karakter olmalıdır; yalnızca boşluk olamaz.', 400)); return;
    }
    setBusy(true);
    try { await onSave(values); setSuccess(true); }
    catch (failure) { setError(failure); }
    finally { setBusy(false); }
  }
  return <form className="edit-form" onSubmit={submit} noValidate>
    <fieldset disabled={busy}>
      <div className="form-grid">{fields.map((field) => {
        const { name, label: fieldLabel, type = 'text', options = [], help, ...rest } = field;
        if (type === 'checks') return <fieldset key={name} className="checks"><legend>{fieldLabel}</legend>{options.map((option) => <label key={option.id} className="check-label"><input type="checkbox" checked={values[name].includes(option.id)} onChange={(e) => change(name, e.target.checked ? [...values[name], option.id] : values[name].filter((id) => id !== option.id))}/>{option.name}</label>)}{help && <small>{help}</small>}</fieldset>;
        if (type === 'checkbox') return <label key={name} className="check-label"><input type="checkbox" checked={values[name]} onChange={(e) => change(name, e.target.checked)}/>{fieldLabel}</label>;
        return <label key={name} className="field"><span>{fieldLabel}</span>{type === 'select' ? <select value={values[name]} onChange={(e) => change(name, e.target.value)} {...rest}><option value="">Seçiniz</option>{options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select> : <input type={type} value={values[name]} onChange={(e) => change(name, e.target.value)} {...rest}/>} {help && <small>{help}</small>}</label>;
      })}</div>
      <ErrorMessage error={error} />
      {success && <p className="success" role="status">Değişiklikler kaydedildi.</p>}
      <div className="form-actions"><button className="button primary" type="submit">{busy ? 'Kaydediliyor…' : label}</button>{onCancel && <button className="button secondary" type="button" onClick={onCancel}>Vazgeç</button>}</div>
    </fieldset>
  </form>;
}

// Tarayıcının doğrulama sonucunu (validity) alanın adıyla Türkçe bir cümleye çevirir.
// Örnek: boş ad → "Üye adı boş bırakılamaz." Kullanıcı hangi alanın neden hatalı olduğunu görür.
function invalidMessage(input) {
  if (!input) return 'Form bilgilerini kontrol edin.';
  const label = input.closest('label')?.querySelector('span')?.textContent?.trim() || 'Bu alan';
  const v = input.validity;
  if (v.valueMissing) return `${label} boş bırakılamaz.`;
  if (v.tooShort) return `${label} en az ${input.minLength} karakter olmalıdır.`;
  if (v.tooLong) return `${label} en fazla ${input.maxLength} karakter olabilir.`;
  if (v.rangeUnderflow || v.rangeOverflow) return `${label} ${input.min} ile ${input.max} arasında olmalıdır.`;
  if (v.stepMismatch) return `${label} en fazla iki ondalık basamaklı olmalıdır.`;
  return `${label} için geçerli bir değer girin.`;
}

export const nameField = { name: 'name', label: 'Üye adı', required: true, minLength: 2, maxLength: 100, autoComplete: 'off' };
export const amountField = (name, label) => ({ name, label, type: 'number', min: 0, max: 1000000, step: '0.01', required: true, inputMode: 'decimal', help: 'Türk lirası · En fazla iki ondalık basamak' });
