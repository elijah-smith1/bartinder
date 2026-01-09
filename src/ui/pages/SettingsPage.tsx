import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useBrandingStore, useOrderStore } from '@/stores';
import { Header, Button } from '@/ui/components';
import { DEMO_MODE } from '@/config/flags';

export function SettingsPage() {
  const { barSlug } = useParams<{ barSlug: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const { branding, updateBranding, resetBranding, uploadLogo } = useBrandingStore();
  const { demoStaffMode, toggleDemoStaffMode } = useOrderStore();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadLogo(file);
    }
  };

  const handleReset = () => {
    resetBranding();
    setShowResetConfirm(false);
  };

  return (
    <div className="min-h-screen safe-bottom">
      <Header showBack backTo={`/b/${barSlug}`} title="Settings" />

      <div className="px-4 py-6 space-y-8">
        {/* Branding section */}
        <section>
          <h2 className="text-sm font-medium text-[color:var(--color-text-muted)] uppercase tracking-wide mb-4">
            Branding
          </h2>

          <div className="space-y-5">
            {/* Bar name */}
            <div>
              <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
                Bar name
              </label>
              <input
                type="text"
                value={branding.barName}
                onChange={(e) => updateBranding({ barName: e.target.value })}
                className="w-full"
                placeholder="Enter bar name"
              />
            </div>

            {/* Logo */}
            <div>
              <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
                Logo
              </label>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-[var(--radius-md)] overflow-hidden bg-[color:var(--color-bg-muted)] flex-shrink-0">
                  {branding.logoUrl ? (
                    <img src={branding.logoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-lg font-semibold"
                      style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
                    >
                      {branding.barName.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Upload
                  </Button>
                  {branding.logoUrl && (
                    <button
                      onClick={() => updateBranding({ logoUrl: undefined })}
                      className="text-xs text-[color:var(--color-text-muted)] hover:text-red-500 text-left"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-[color:var(--color-text-muted)] mt-2">
                PNG, JPG, or SVG. Appears in header and home screen.
              </p>
            </div>

            {/* Accent color */}
            <div>
              <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
                Accent color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={branding.accentHex ?? '#a78bfa'}
                  onChange={(e) => updateBranding({ accentHex: e.target.value })}
                />
                <input
                  type="text"
                  value={branding.accentHex ?? '#a78bfa'}
                  onChange={(e) => updateBranding({ accentHex: e.target.value })}
                  className="w-24 font-mono text-sm"
                  placeholder="#a78bfa"
                />
              </div>
              <p className="text-xs text-[color:var(--color-text-muted)] mt-2">
                Used for buttons, highlights, and badges.
              </p>
            </div>

            {/* Theme mode */}
            <div>
              <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
                Theme
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => updateBranding({ mode: 'dark' })}
                  className={`flex-1 py-2.5 rounded-[var(--radius-md)] text-sm font-medium border transition-colors ${
                    branding.mode === 'dark'
                      ? 'border-[color:var(--color-accent)] text-[color:var(--color-accent)]'
                      : 'border-[color:var(--color-border)] text-[color:var(--color-text-secondary)]'
                  }`}
                >
                  Dark
                </button>
                <button
                  onClick={() => updateBranding({ mode: 'light' })}
                  className={`flex-1 py-2.5 rounded-[var(--radius-md)] text-sm font-medium border transition-colors ${
                    branding.mode === 'light'
                      ? 'border-[color:var(--color-accent)] text-[color:var(--color-accent)]'
                      : 'border-[color:var(--color-border)] text-[color:var(--color-text-secondary)]'
                  }`}
                >
                  Light
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Demo section */}
        {DEMO_MODE && (
          <section>
            <h2 className="text-sm font-medium text-[color:var(--color-text-muted)] uppercase tracking-wide mb-4">
              Demo Controls
            </h2>

            <div className="flex items-center justify-between p-4 rounded-[var(--radius-md)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border-subtle)]">
              <div>
                <h3 className="text-sm font-medium text-[color:var(--color-text)]">Staff Mode</h3>
                <p className="text-xs text-[color:var(--color-text-muted)]">
                  Show controls to mark orders ready
                </p>
              </div>
              <button
                onClick={toggleDemoStaffMode}
                className={`w-11 h-6 rounded-full transition-colors ${
                  demoStaffMode ? 'bg-[color:var(--color-accent)]' : 'bg-[color:var(--color-border)]'
                }`}
                role="switch"
                aria-checked={demoStaffMode}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    demoStaffMode ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </section>
        )}

        {/* Reset section */}
        <section>
          <h2 className="text-sm font-medium text-[color:var(--color-text-muted)] uppercase tracking-wide mb-4">
            Reset
          </h2>

          {showResetConfirm ? (
            <div className="p-4 rounded-[var(--radius-md)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)]">
              <p className="text-sm text-[color:var(--color-text)] mb-3">
                Reset all branding to defaults?
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setShowResetConfirm(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-sm text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text)]"
            >
              Reset to defaults
            </button>
          )}
        </section>

        {/* About */}
        <section className="pt-4 border-t border-[color:var(--color-border-subtle)]">
          <p className="text-xs text-[color:var(--color-text-muted)]">
            Bartinder Demo v1.0.0
          </p>
        </section>
      </div>
    </div>
  );
}
