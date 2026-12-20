import { useRef, useState } from 'react';
import {
  useStore,
  setSetting,
  setFreezeEnabled,
  exportBackup,
  exportNotes,
  restoreBackup,
  resetAll,
  istDate,
} from '../storage/store.js';
import { navigate } from '../router.js';
import { downloadForOffline, offlineSupported } from '../offline.js';

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Settings() {
  const state = useStore();
  const fileRef = useRef(null);
  const [msg, setMsg] = useState('');
  const [off, setOff] = useState('');
  const [offBusy, setOffBusy] = useState(false);
  const theme = state.settings?.theme || 'auto';
  const lastBackup = state.settings?.lastBackup;

  const saveOffline = async () => {
    setOffBusy(true);
    setOff('Saving... 0%');
    try {
      const r = await downloadForOffline((d, t) => setOff(`Saving... ${Math.round((d / t) * 100)}%`));
      setOff(
        r.failed
          ? `Saved ${r.ok} files, ${r.failed} failed. Check your connection and try again.`
          : `Done. ${r.ok} files saved. The app now works offline.`
      );
    } catch (e) {
      setOff('Could not save for offline use. Check your connection and try again.');
    }
    setOffBusy(false);
  };

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    let kind = null;
    try {
      kind = JSON.parse(text).kind;
    } catch (err) {
      /* handled by restoreBackup */
    }
    if (kind === 'deh-backup' && !window.confirm('Replace ALL progress on this device with this backup?'))
      return;
    setMsg(restoreBackup(text).message);
  };

  const reset = () => {
    if (!window.confirm('Delete ALL progress, notes and bookmarks on this device?')) return;
    if (!window.confirm('Really delete everything? (A safety copy is kept on this device.)')) return;
    resetAll();
    setMsg('All data was reset.');
  };

  return (
    <div className="screen">
      <button className="back" onClick={() => navigate('/progress')}>
        ← Progress
      </button>
      <h1 className="greeting">Settings</h1>

      <div className="card">
        <h3>Theme</h3>
        <div className="btn-row">
          {[
            ['auto', 'Auto'],
            ['light', 'Light'],
            ['dark', 'Dark'],
          ].map(([v, l]) => (
            <button
              key={v}
              className={'btn small ' + (theme === v ? 'primary' : 'accent')}
              onClick={() => setSetting('theme', v)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Offline use</h3>
        <p className="muted">
          Save all lessons, questions and flashcards on this device so you can study without
          internet. Run it again after new content is added.
        </p>
        {offlineSupported() ? (
          <button className="btn small primary" disabled={offBusy} onClick={saveOffline}>
            Make available offline
          </button>
        ) : (
          <p className="muted">Offline mode is not supported in this browser.</p>
        )}
        {off ? <p className="muted">{off}</p> : null}
      </div>

      <div className="card">
        <h3>Streak freeze</h3>
        <p className="muted">
          You earn a freeze for every 7-day streak (max 2). If you miss days, freezes are used
          automatically to protect a streak of 2+ days.
        </p>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
          <input
            type="checkbox"
            checked={state.streak.freezeEnabled !== false}
            onChange={(e) => setFreezeEnabled(e.target.checked)}
          />
          <span>Use streak freezes ({state.streak.freezes || 0} available)</span>
        </label>
      </div>

      <div className="card">
        <h3>Backup and restore</h3>
        <p className="muted">
          Your progress is stored only in this browser on this device. It is not synced to other
          phones or computers. Export a backup regularly, and use it to move to a new device. Keep
          backup files private (do not upload them to GitHub).
        </p>
        <p className="muted">
          Last backup: {lastBackup ? lastBackup.slice(0, 10) : 'never'}
        </p>
        <button
          className="btn primary"
          onClick={() => download(`de-hub-backup-${istDate()}.json`, exportBackup())}
        >
          ⬇️ Export full backup
        </button>
        <button
          className="btn accent"
          onClick={() => download(`de-hub-notes-${istDate()}.json`, exportNotes())}
        >
          ⬇️ Export notes only
        </button>
        <button className="btn accent" onClick={() => fileRef.current && fileRef.current.click()}>
          ⬆️ Import a backup or notes file
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={onFile}
        />
        {msg && <p style={{ marginBottom: 0 }}>{msg}</p>}
      </div>

      <div className="card">
        <h3>Reset</h3>
        <p className="muted">Clears everything on this device. Export a backup first.</p>
        <button className="btn danger" onClick={reset}>
          Reset all data
        </button>
      </div>
    </div>
  );
}
