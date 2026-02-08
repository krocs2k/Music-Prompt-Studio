'use client';

import { useState, useEffect } from 'react';
import { Settings, Eye, EyeOff, Save, Info, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  id: string;
  key: string;
  settings: Record<string, any>;
  updatedAt: string;
}

interface IntegrationInfo {
  webhookUrl?: string;
  callbackUrl?: string;
  webhookEvents?: string[];
  authorizedJavaScriptOrigins?: string[];
  propertyType?: string;
  dataStreamType?: string;
}

export default function IntegrationsTab() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);
  const [integrationInfo, setIntegrationInfo] = useState<IntegrationInfo | null>(null);
  const [editingSettings, setEditingSettings] = useState<Record<string, string>>({});
  const [initialSettings, setInitialSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [showValues, setShowValues] = useState<Record<string, boolean>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      const response = await fetch('/api/admin/integrations');
      if (response.ok) {
        const data = await response.json();
        setIntegrations(data.integrations);
      }
    } catch (error) {
      console.error('Failed to fetch integrations:', error);
      toast.error('Failed to load integrations');
    } finally {
      setLoading(false);
    }
  };

  const fetchIntegrationDetails = async (key: string) => {
    try {
      const response = await fetch(`/api/admin/integrations/${key}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedIntegration(key);
        setIntegrationInfo(data.info);
        // Populate form with existing values (unmasked from database)
        const settings = data.integration.settings || {};
        setInitialSettings(settings);
        setEditingSettings(settings);
      } else if (response.status === 404) {
        // Integration not configured yet, show empty form
        setSelectedIntegration(key);
        // Get integration info for the key
        const baseUrl = window.location.origin;
        let info: IntegrationInfo = {};
        
        if (key === 'stripe') {
          info = {
            webhookUrl: `${baseUrl}/api/billing/webhook`,
            webhookEvents: [
              'checkout.session.completed',
              'customer.subscription.created',
              'customer.subscription.updated',
              'customer.subscription.deleted',
              'invoice.payment_succeeded',
              'invoice.payment_failed',
            ],
          };
        } else if (key === 'google_sso') {
          info = {
            callbackUrl: `${baseUrl}/api/auth/callback/google`,
            authorizedJavaScriptOrigins: [baseUrl],
          };
        } else if (key === 'google_analytics') {
          info = {
            propertyType: 'GA4',
            dataStreamType: 'Web',
          };
        } else if (key === 'llm_api') {
          info = {};
        }
        
        setIntegrationInfo(info);
        setInitialSettings({});
        setEditingSettings({});
      }
    } catch (error) {
      console.error('Failed to fetch integration details:', error);
      toast.error('Failed to load integration details');
    }
  };

  const handleSaveIntegration = async (key: string) => {
    // Check if any changes were made
    const hasChanges = Object.keys(editingSettings).some(
      (k) => editingSettings[k] !== initialSettings[k]
    );

    if (!hasChanges && Object.keys(initialSettings).length > 0) {
      toast.info('No changes detected');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/integrations/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: editingSettings }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success('Integration settings saved successfully!', {
          description: data.message || 'Settings have been updated.',
          duration: 6000,
        });
        fetchIntegrations();
        setInitialSettings(editingSettings);
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update integration');
      }
    } catch (error) {
      console.error('Failed to update integration:', error);
      toast.error('Failed to update integration');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const getIntegrationName = (key: string) => {
    const names: Record<string, string> = {
      stripe: 'Stripe',
      google_sso: 'Google SSO',
      google_analytics: 'Google Analytics',
      llm_api: 'LLM API Configuration',
    };
    return names[key] || key;
  };

  const getIntegrationIcon = (key: string) => {
    return <Settings className="w-5 h-5" />;
  };

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading integrations...</div>;
  }

  const allIntegrationKeys = ['stripe', 'google_sso', 'google_analytics', 'llm_api'];
  const existingKeys = new Set(integrations.map(i => i.key));
  const missingIntegrations = allIntegrationKeys.filter(k => !existingKeys.has(k));

  return (
    <div className="space-y-6">
      {/* Existing Integrations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {allIntegrationKeys.map((key) => {
          const integration = integrations.find(i => i.key === key);
          const isConfigured = !!integration;

          return (
            <div
              key={key}
              className={`bg-card rounded-lg border ${
                isConfigured ? 'border-primary/30' : 'border-border'
              } p-6 cursor-pointer hover:shadow-lg transition-all ${
                selectedIntegration === key ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => fetchIntegrationDetails(key)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  {getIntegrationIcon(key)}
                </div>
                {isConfigured ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Info className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{getIntegrationName(key)}</h3>
              <p className="text-sm text-muted-foreground">
                {isConfigured ? 'Configured' : 'Not configured'}
              </p>
              {isConfigured && integration && (
                <p className="text-xs text-muted-foreground mt-2">
                  Updated: {new Date(integration.updatedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Integration Details */}
      {selectedIntegration && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-xl font-semibold text-foreground mb-6">
            {getIntegrationName(selectedIntegration)} Configuration
          </h3>

          {/* Integration Info */}
          {integrationInfo && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Integration Information
              </h4>
              <div className="space-y-2 text-sm">
                {integrationInfo.webhookUrl && (
                  <div>
                    <span className="text-muted-foreground">Webhook URL:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="flex-1 bg-background px-3 py-2 rounded border border-border text-foreground">
                        {integrationInfo.webhookUrl}
                      </code>
                      <button
                        onClick={() => handleCopy(integrationInfo.webhookUrl!, 'webhook')}
                        className="p-2 hover:bg-accent rounded transition-colors"
                      >
                        {copiedField === 'webhook' ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
                {integrationInfo.callbackUrl && (
                  <div>
                    <span className="text-muted-foreground">Callback URL:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="flex-1 bg-background px-3 py-2 rounded border border-border text-foreground">
                        {integrationInfo.callbackUrl}
                      </code>
                      <button
                        onClick={() => handleCopy(integrationInfo.callbackUrl!, 'callback')}
                        className="p-2 hover:bg-accent rounded transition-colors"
                      >
                        {copiedField === 'callback' ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
                {integrationInfo.webhookEvents && (
                  <div>
                    <span className="text-muted-foreground">Webhook Events:</span>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {integrationInfo.webhookEvents.map((event) => (
                        <span
                          key={event}
                          className="px-2 py-1 bg-background border border-border rounded text-xs text-foreground"
                        >
                          {event}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings Form */}
          <div className="space-y-4">
            {selectedIntegration === 'stripe' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Secret Key
                  </label>
                  <div className="relative">
                    <input
                      type={showValues['secretKey'] ? 'text' : 'password'}
                      value={editingSettings['secretKey'] || ''}
                      onChange={(e) =>
                        setEditingSettings({ ...editingSettings, secretKey: e.target.value })
                      }
                      className="w-full bg-input border border-input rounded-lg px-4 py-2 pr-10 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="sk_live_... or sk_test_..."
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowValues({ ...showValues, secretKey: !showValues['secretKey'] })
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showValues['secretKey'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    ⚠️ Switching between test (sk_test_) and live (sk_live_) modes will automatically invalidate existing customer IDs. Users will be assigned new IDs on their next checkout.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Publishable Key
                  </label>
                  <input
                    type="text"
                    value={editingSettings['publishableKey'] || ''}
                    onChange={(e) =>
                      setEditingSettings({ ...editingSettings, publishableKey: e.target.value })
                    }
                    className="w-full bg-input border border-input rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="pk_live_..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Webhook Secret
                  </label>
                  <div className="relative">
                    <input
                      type={showValues['webhookSecret'] ? 'text' : 'password'}
                      value={editingSettings['webhookSecret'] || ''}
                      onChange={(e) =>
                        setEditingSettings({ ...editingSettings, webhookSecret: e.target.value })
                      }
                      className="w-full bg-input border border-input rounded-lg px-4 py-2 pr-10 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="whsec_..."
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowValues({ ...showValues, webhookSecret: !showValues['webhookSecret'] })
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showValues['webhookSecret'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {selectedIntegration === 'google_sso' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Client ID
                  </label>
                  <input
                    type="text"
                    value={editingSettings['clientId'] || ''}
                    onChange={(e) =>
                      setEditingSettings({ ...editingSettings, clientId: e.target.value })
                    }
                    className="w-full bg-input border border-input rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="*.apps.googleusercontent.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Client Secret
                  </label>
                  <div className="relative">
                    <input
                      type={showValues['clientSecret'] ? 'text' : 'password'}
                      value={editingSettings['clientSecret'] || ''}
                      onChange={(e) =>
                        setEditingSettings({ ...editingSettings, clientSecret: e.target.value })
                      }
                      className="w-full bg-input border border-input rounded-lg px-4 py-2 pr-10 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="GOCSPX-..."
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowValues({ ...showValues, clientSecret: !showValues['clientSecret'] })
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showValues['clientSecret'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {selectedIntegration === 'google_analytics' && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Measurement ID
                </label>
                <input
                  type="text"
                  value={editingSettings['measurementId'] || ''}
                  onChange={(e) =>
                    setEditingSettings({ ...editingSettings, measurementId: e.target.value })
                  }
                  className="w-full bg-input border border-input rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="G-XXXXXXXXXX"
                />
              </div>
            )}

            {selectedIntegration === 'llm_api' && (
              <>
                {/* Info Banner */}
                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    LLM API Configuration
                  </h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Choose your preferred LLM provider. RouteLLM provides access to multiple models through Abacus.AI. 
                    Or use your own OpenAI or Gemini API keys for direct access.
                  </p>
                  <div className="mt-3 space-y-1 text-xs text-blue-700 dark:text-blue-300">
                    <p>• <strong>RouteLLM:</strong> Uses models gpt-5-mini (prompt) and gemini-3-flash-preview (lyrics)</p>
                    <p>• <strong>OpenAI:</strong> Uses gpt-4o-mini model for both prompt and lyrics generation</p>
                    <p>• <strong>Gemini:</strong> Uses gemini-2.0-flash-exp model for both prompt and lyrics generation</p>
                  </div>
                </div>

                {/* Provider Selection */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    API Provider
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <input
                        type="radio"
                        name="provider"
                        value="routellm"
                        checked={(editingSettings['provider'] || 'routellm') === 'routellm'}
                        onChange={(e) =>
                          setEditingSettings({ ...editingSettings, provider: e.target.value })
                        }
                        className="w-4 h-4"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-foreground">RouteLLM (Abacus.AI)</div>
                        <div className="text-sm text-muted-foreground">
                          Default option - Uses existing ABACUSAI_API_KEY
                        </div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <input
                        type="radio"
                        name="provider"
                        value="openai"
                        checked={editingSettings['provider'] === 'openai'}
                        onChange={(e) =>
                          setEditingSettings({ ...editingSettings, provider: e.target.value })
                        }
                        className="w-4 h-4"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-foreground">OpenAI</div>
                        <div className="text-sm text-muted-foreground">
                          Use your own OpenAI API key - Model: gpt-4o-mini
                        </div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <input
                        type="radio"
                        name="provider"
                        value="gemini"
                        checked={editingSettings['provider'] === 'gemini'}
                        onChange={(e) =>
                          setEditingSettings({ ...editingSettings, provider: e.target.value })
                        }
                        className="w-4 h-4"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-foreground">Google Gemini</div>
                        <div className="text-sm text-muted-foreground">
                          Use your own Gemini API key - Model: gemini-2.0-flash-exp
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* OpenAI API Key */}
                {editingSettings['provider'] === 'openai' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      OpenAI API Key
                    </label>
                    <div className="relative">
                      <input
                        type={showValues['openaiKey'] ? 'text' : 'password'}
                        value={editingSettings['openaiKey'] || ''}
                        onChange={(e) =>
                          setEditingSettings({ ...editingSettings, openaiKey: e.target.value })
                        }
                        className="w-full bg-input border border-input rounded-lg px-4 py-2 pr-12 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="sk-proj-..."
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowValues({ ...showValues, openaiKey: !showValues['openaiKey'] })
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showValues['openaiKey'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Get your API key from{' '}
                      <a
                        href="https://platform.openai.com/api-keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        OpenAI Platform
                      </a>
                    </p>
                  </div>
                )}

                {/* Gemini API Key */}
                {editingSettings['provider'] === 'gemini' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Gemini API Key
                    </label>
                    <div className="relative">
                      <input
                        type={showValues['geminiKey'] ? 'text' : 'password'}
                        value={editingSettings['geminiKey'] || ''}
                        onChange={(e) =>
                          setEditingSettings({ ...editingSettings, geminiKey: e.target.value })
                        }
                        className="w-full bg-input border border-input rounded-lg px-4 py-2 pr-12 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="AIza..."
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowValues({ ...showValues, geminiKey: !showValues['geminiKey'] })
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showValues['geminiKey'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Get your API key from{' '}
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Google AI Studio
                      </a>
                    </p>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-end pt-4">
              <button
                onClick={() => handleSaveIntegration(selectedIntegration)}
                disabled={saving}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 py-2 rounded-lg transition-all shadow-lg shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
