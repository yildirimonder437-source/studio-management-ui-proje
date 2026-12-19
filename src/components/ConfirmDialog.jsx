// Silme gibi geri alınamayan işlemlerden önce onay ister.
// onConfirm API isteğini yapar: başarılıysa pencere kapanır ve sayfa listeyi yeniler;
// başarısızsa (ör. 409) pencere açık kalır ve API'nin hata mesajı kullanıcıya gösterilir.
import { useEffect, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';

export default function ConfirmDialog({
  title,
  children,
  confirmLabel = 'Sil',
  busyLabel = 'Siliniyor…',
  onConfirm,
  onClose,
  renderErrorHelp,
}) {
  const dialogRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose(true);
    } catch (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose(false);
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <div className="confirm-body">{children}</div>
      <ErrorMessage error={error} />
      {error && renderErrorHelp?.(error, () => setError(null))}
      <div className="form-actions">
        <button type="button" className="button danger" onClick={confirm} disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </button>
        <button type="button" className="button secondary" onClick={() => onClose(false)} disabled={busy}>
          Vazgeç
        </button>
      </div>
    </dialog>
  );
}
