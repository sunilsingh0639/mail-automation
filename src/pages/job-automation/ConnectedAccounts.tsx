import React, { useEffect, useState } from 'react';
import { Link2, Info, FileSpreadsheet, Image, Globe, CheckCircle, ArrowRight, X, Eye, EyeOff } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { JobProvider } from '../../types/job-automation';
import { apiService } from '../../services/api.service';

interface UrlFetchResult {
  sourceUrl: string;
  title?: string;
  companyName?: string;
  location?: string;
  jobType?: string;
  description?: string;
  extractedEmails: string[];
  textSnippet: string;
  source: string;
}

export default function ConnectedAccountsPage() {
  const navigate = useNavigate();
  const [providers, setProviders] = useState<JobProvider[]>([]);
  const [providerAction, setProviderAction] = useState<string | null>(null);
  const [discovering, setDiscovering] = useState(false);
  const [lastDiscovery, setLastDiscovery] = useState<
    Awaited<ReturnType<typeof jobAutomationService.discoverJobs>> | null
  >(null);
  const [urlInput, setUrlInput] = useState('');
  const [fetching, setFetching] = useState(false);
  const [fetchResult, setFetchResult] = useState<UrlFetchResult | null>(null);
  const [selectedEmail, setSelectedEmail] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [jsearchOpen, setJsearchOpen] = useState(false);
  const [jsearchKey, setJsearchKey] = useState('');
  const [jsearchHost, setJsearchHost] = useState('jsearch.p.rapidapi.com');
  const [jsearchMasked, setJsearchMasked] = useState('');
  const [jsearchConfigured, setJsearchConfigured] = useState(false);
  const [jsearchConnected, setJsearchConnected] = useState(false);
  const [showJsearchKey, setShowJsearchKey] = useState(false);
  const [jsearchBusy, setJsearchBusy] = useState(false);
  const [setupProvider, setSetupProvider] = useState<JobProvider | null>(null);
  const [setupInput, setSetupInput] = useState('');
  const [setupBusy, setSetupBusy] = useState(false);
  const [preferencesRequired, setPreferencesRequired] = useState(false);

  useEffect(() => {
    jobAutomationService.getProviders()
      .then(setProviders)
      .catch(() => toast.error('Failed to load job providers'));
  }, []);

  const toggleProvider = async (provider: JobProvider) => {
    setProviderAction(provider.key);
    if (provider.key === 'JSearch') {
      setJsearchOpen(true);
      try {
        const config = await jobAutomationService.getJSearchConfiguration();
        setJsearchConfigured(config?.configured ?? false);
        setJsearchConnected(config?.connected ?? false);
        setJsearchMasked(config?.apiKeyMasked || '');
        setJsearchHost(config?.host || 'jsearch.p.rapidapi.com');
        setJsearchKey('');
      } catch (e: any) {
        toast.error(e.message || 'Failed to load JSearch configuration');
        setJsearchConfigured(false);
        setJsearchConnected(false);
        setJsearchMasked('');
        setJsearchHost('jsearch.p.rapidapi.com');
      } finally {
        setProviderAction(null);
      }
      return;
    }
    if (!provider.connected) {
      setSetupProvider(provider);
      setSetupInput('');
      setProviderAction(null);
      return;
    }
    if (provider.key === 'LinkedIn') {
      try {
        await fetch(`${apiService.API_BASE_URL}/job-platforms/linkedin/disconnect`, {
          method: 'POST',
          credentials: 'include'
        });
        toast.success('LinkedIn disconnected');
        setProviders(await jobAutomationService.getProviders());
      } catch (e: any) {
        toast.error(e.message || 'LinkedIn disconnect failed');
      } finally {
        setProviderAction(null);
      }
      return;
    }
    try {
      if (provider.connected) {
        await jobAutomationService.disconnectProvider(provider.key);
        toast.success(`${provider.name} disconnected`);
      } else {
        const result = await jobAutomationService.connectProvider(provider.key);
        toast.success(`${provider.name} connected and synchronized`);
      }
      setProviders(await jobAutomationService.getProviders());
    } catch (e: any) {
      try { setProviders(await jobAutomationService.getProviders()); } catch { /* retain the action error */ }
      toast.error(e.message || 'Provider action failed');
    } finally {
      setProviderAction(null);
    }
  };

  const saveProviderSetup = async () => {
    if (!setupProvider) return;
    if (!['Greenhouse', 'Lever'].includes(setupProvider.key) || setupInput.trim()) {
      setSetupBusy(true);
      try {
        await jobAutomationService.connectProvider(
          setupProvider.key,
          ['Greenhouse', 'Lever'].includes(setupProvider.key) ? setupInput.trim() : undefined);
        toast.success(`${setupProvider.name} configuration saved`);
        setSetupProvider(null);
        setProviders(await jobAutomationService.getProviders());
      } catch (e: any) {
        toast.error(e.message || 'Provider configuration failed');
      } finally {
        setSetupBusy(false);
      }
    } else {
      toast.error(`Enter one or more ${setupProvider.key} identifiers`);
    }
  };

  const testJSearch = async () => {
    if (!jsearchKey.trim()) return toast.error('Enter the RapidAPI key');
    if (jsearchHost.trim().toLowerCase() !== 'jsearch.p.rapidapi.com')
      return toast.error('Host must be jsearch.p.rapidapi.com');
    setJsearchBusy(true);
    try {
      await jobAutomationService.testJSearchConfiguration(jsearchKey.trim(), jsearchHost.trim());
      toast.success('JSearch connection verified');
    } catch (e: any) {
      toast.error(e.message || 'JSearch verification failed');
    } finally {
      setJsearchBusy(false);
    }
  };

  const saveJSearch = async () => {
    if (!jsearchKey.trim() && !jsearchConfigured) return toast.error('Enter the RapidAPI key');
    if (jsearchHost.trim().toLowerCase() !== 'jsearch.p.rapidapi.com')
      return toast.error('Host must be jsearch.p.rapidapi.com');
    setJsearchBusy(true);
    try {
      await jobAutomationService.saveJSearchConfiguration(jsearchKey.trim(), jsearchHost.trim());
      toast.success('JSearch configuration saved');
      setJsearchOpen(false);
      setProviders(await jobAutomationService.getProviders());
    } catch (e: any) {
      toast.error(e.message || 'JSearch save failed');
    } finally {
      setJsearchBusy(false);
    }
  };

  const discover = async () => {
    setDiscovering(true);
    setPreferencesRequired(false);
    try {
      const result = await jobAutomationService.discoverJobs();
      setLastDiscovery(result);
      await jobAutomationService.getProviders().then(setProviders);
      if (result.success)
        toast.success(result.jobsAdded === 0 && result.duplicatesSkipped > 0
          ? `${result.duplicatesSkipped} duplicate jobs skipped for your account; ${result.existingJobsMatched} existing matching jobs remain visible`
          : `${result.jobsAdded} jobs discovered; ${result.duplicatesSkipped} duplicates skipped`);
      else {
        const message = result.errorMessage || 'Job discovery failed';
        setPreferencesRequired(/preferences|job title|keyword/i.test(message));
        toast.error(message);
      }
    } catch (e: any) {
      const message = e?.message || 'Discovery failed';
      const needsPreferences = /preferences|job title|keyword/i.test(message);
      setPreferencesRequired(needsPreferences);
      toast.error(message);
    } finally {
      setDiscovering(false);
    }
  };

  const handleFetch = async () => {
    if (!urlInput.trim()) return toast.error('Enter a URL first');
    setFetching(true);
    setFetchResult(null);
    try {
      const result = await jobAutomationService.fetchFromUrl(urlInput.trim());
      setFetchResult(result);
      setTitle(result.title || '');
      setCompany(result.companyName || '');
      setLocation(result.location || '');
      setJobType(result.jobType || '');
      setDescription(result.description || result.textSnippet || '');
      if (result.extractedEmails.length > 0) setSelectedEmail(result.extractedEmails[0]);
      toast.success(`Fetched. ${result.extractedEmails.length} email(s) found.`);
    } catch (e: any) {
      toast.error(e.message || 'Fetch failed');
    } finally {
      setFetching(false);
    }
  };

  const handleSavePost = async () => {
    if (!title.trim() || !company.trim()) return toast.error('Title and company are required');
    setSaving(true);
    try {
      await jobAutomationService.createHiringPost({
        title: title.trim(),
        companyName: company.trim(),
        location: location.trim() || undefined,
        jobType: jobType.trim() || undefined,
        contactEmail: selectedEmail || undefined,
        sourceUrl: fetchResult?.sourceUrl,
        description: description.trim() || undefined,
        source: 'URL',
      });
      toast.success('Hiring post saved from URL');
      setFetchResult(null);
      setUrlInput('');
      setTitle('');
      setCompany('');
      setLocation('');
      setJobType('');
      setDescription('');
      setSelectedEmail('');
      navigate('/job-automation/hiring-posts');
    } catch (e: any) {
      toast.error(e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#F1F5FF]">Connected Accounts</h1>
        <p className="text-sm text-[#8899BB] mt-1">Import sources for hiring posts and job discovery.</p>
      </div>

      <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
        <Info size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-300">
          LinkedIn and Naukri do not provide public APIs for individual developers.
          All available import methods are listed below. Job matching and automated application
          sending work fully with manually imported posts.
        </p>
      </div>

      {preferencesRequired && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-amber-300">Job Preferences are required for discovery.</p>
            <p className="mt-1 text-xs text-amber-200/80">Configure at least one job title or keyword, then retry Discover Jobs.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/job-automation/preferences')}
            className="min-h-11 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white"
          >
            Configure Job Preferences
          </button>
        </div>
      )}

      <div className="min-w-0 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#F1F5FF]">Job Source Providers</h2>
            <p className="text-xs text-[#8899BB] mt-0.5">Capabilities reflect available integrations and platform restrictions.</p>
          </div>
          <button
            onClick={discover}
            disabled={discovering}
            className="flex min-h-11 items-center justify-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium"
          >
            <Globe size={14} /> {discovering ? 'Discovering...' : 'Discover Jobs'}
          </button>
        </div>
        {lastDiscovery && (
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-xs text-[#A5B3CC]">
            <p className="mb-3 text-sm font-semibold text-[#F1F5FF]">Last discovery</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <span>Fetched: <b className="text-white">{lastDiscovery.totalJobsFetched}</b></span>
              <span>Matched: <b className="text-white">{lastDiscovery.matchedJobs}</b></span>
              <span>New: <b className="text-white">{lastDiscovery.jobsAdded}</b></span>
              <span>Existing matching: <b className="text-white">{lastDiscovery.existingJobsMatched}</b></span>
              <span>Invalid: <b className="text-white">{lastDiscovery.invalidRecords}</b></span>
              <span>In-response duplicates: <b className="text-white">{lastDiscovery.inBatchDuplicates}</b></span>
              <span>Current-user duplicates: <b className="text-white">{lastDiscovery.currentUserDatabaseDuplicates}</b></span>
              <span>Cross-provider duplicates: <b className="text-white">{lastDiscovery.crossProviderDuplicates}</b></span>
            </div>
            {lastDiscovery.providers?.length > 0 && (
              <div className="mt-3 space-y-1">
                {lastDiscovery.providers.map(p => (
                  <p key={p.provider}>{p.provider}: {p.status} — {p.jobsFetched} fetched
                    {p.message ? ` — ${p.message}` : ''}</p>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {providers.map(provider => (
            <div key={provider.key} className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F1F5FF]">{provider.name}</p>
                  <p className="text-xs text-[#8899BB]">{provider.authenticationMethod}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  provider.connected ? 'bg-green-500/20 text-green-400' : 'bg-[#13223D] text-[#8899BB]'
                }`}>{provider.connected ? 'Connected' : 'Disconnected'}</span>
              </div>
              <p className="text-xs text-yellow-300">{provider.capabilityStatus}</p>
              <div className="flex flex-wrap gap-1 text-xs">
                {provider.jobDiscovery && <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-300">Job discovery</span>}
                {provider.assistedApplication && <span className="px-2 py-1 rounded bg-violet-500/10 text-violet-300">Assisted</span>}
                {provider.directApplication && <span className="px-2 py-1 rounded bg-green-500/10 text-green-300">Direct apply</span>}
              </div>
              {provider.key === 'LinkedIn' && (
                <div className="grid grid-cols-2 gap-1 text-xs">
                  <span className={provider.accountConnected ? 'text-green-400' : 'text-[#8899BB]'}>
                    Account: {provider.accountConnected ? 'Connected' : 'Not connected'}
                  </span>
                  <span className={provider.profileAuthorized ? 'text-green-400' : 'text-[#8899BB]'}>
                    Profile: {provider.profileAuthorized ? 'Authorized' : 'Not authorized'}
                  </span>
                  <span className={provider.jobDiscoveryEnabled ? 'text-green-400' : 'text-[#8899BB]'}>
                    Discovery: {provider.jobDiscoveryEnabled ? 'Enabled' : 'Not enabled'}
                  </span>
                  <span className={provider.applicationSubmissionAuthorized ? 'text-green-400' : 'text-[#8899BB]'}>
                    Applications: {provider.applicationSubmissionAuthorized ? 'Authorized' : 'Not authorized'}
                  </span>
                </div>
              )}
              {provider.errorMessage && <p className="text-xs text-red-400 break-words">{provider.errorMessage}</p>}
              {provider.lastSyncDate && <p className="text-xs text-[#8899BB]">Last sync: {new Date(provider.lastSyncDate).toLocaleString()}</p>}
              <button
                onClick={() => toggleProvider(provider)}
                disabled={providerAction === provider.key}
                className="min-h-11 w-full px-3 py-2 rounded-xl border border-[rgba(148,163,184,0.15)] text-xs font-medium text-[#A5B3CC] hover:text-white disabled:opacity-50"
              >
                {providerAction === provider.key ? 'Please wait...' : provider.connected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {setupProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-violet-500/30 bg-[#0F1E35] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#F1F5FF]">{setupProvider.name} Setup</h2>
                <p className="mt-1 text-xs text-[#8899BB]">Status: {setupProvider.connected ? 'Connected' : 'Not Configured'}</p>
              </div>
              <button type="button" onClick={() => setSetupProvider(null)} className="text-[#8899BB] hover:text-white" aria-label="Close"><X size={18} /></button>
            </div>

            {setupProvider.key === 'LinkedIn' && (
              <div className="mt-4 space-y-3 text-xs text-[#A5B3CC]">
                <p>Connect your own LinkedIn account through the CareerMailer OAuth application.</p>
                <ol className="list-decimal space-y-1 pl-5">
                  <li>Click Continue to LinkedIn.</li>
                  <li>Sign in and authorize the requested profile permissions.</li>
                  <li>Complete the callback and verify the connected profile.</li>
                </ol>
                <p className="text-yellow-300">Profile authorization does not authorize job discovery or application submission.</p>
                <button type="button" onClick={() => { window.location.href = `${apiService.API_BASE_URL}/job-platforms/linkedin/start`; }} className="min-h-11 w-full rounded-xl bg-violet-600 px-4 text-sm font-medium text-white">Continue to LinkedIn</button>
              </div>
            )}

            {setupProvider.key === 'Greenhouse' && (
              <div className="mt-4 space-y-3">
                <ol className="list-decimal space-y-1 pl-5 text-xs text-[#A5B3CC]">
                  <li>Open a company's Greenhouse careers page.</li>
                  <li>Identify the public board token.</li>
                  <li>Enter one or more tokens separated by commas.</li>
                  <li>Verify and save the configuration.</li>
                </ol>
                <label className="block text-xs font-medium text-[#A5B3CC]">Board tokens
                  <input value={setupInput} onChange={e => setSetupInput(e.target.value)} placeholder="stripe, airbnb, databricks" className="mt-1 min-h-11 w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#13223D] px-3 text-sm text-white" />
                </label>
              </div>
            )}

            {setupProvider.key === 'Lever' && (
              <div className="mt-4 space-y-3">
                <ol className="list-decimal space-y-1 pl-5 text-xs text-[#A5B3CC]">
                  <li>Open a company's Lever careers page.</li>
                  <li>Identify the company site identifier.</li>
                  <li>Enter one or more identifiers separated by commas.</li>
                  <li>Verify and save the configuration.</li>
                </ol>
                <label className="block text-xs font-medium text-[#A5B3CC]">Company identifiers
                  <input value={setupInput} onChange={e => setSetupInput(e.target.value)} placeholder="zoox, wealthsimple" className="mt-1 min-h-11 w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#13223D] px-3 text-sm text-white" />
                </label>
              </div>
            )}

            {['Naukri', 'Indeed', 'Foundit'].includes(setupProvider.key) && (
              <div className="mt-4 space-y-3 text-xs text-[#A5B3CC]">
                <p className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-yellow-300">
                  {setupProvider.key === 'Indeed' ? 'Partner Approval Required — assisted mode.' : 'Assisted Mode Available.'}
                </p>
                <p>{setupProvider.key === 'Indeed'
                  ? 'Authorized Indeed feed access requires official partnership approval and supported credentials.'
                  : 'Direct account integration requires authorized API access. Use manual job import and open original application pages.'}</p>
                <p>CareerMailer will not request passwords, browser cookies, or unauthorized session tokens.</p>
              </div>
            )}

            {setupProvider.key !== 'LinkedIn' && (
              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setSetupProvider(null)} className="min-h-11 rounded-xl border border-[rgba(148,163,184,0.2)] px-4 text-sm text-[#A5B3CC]">Cancel</button>
                {!['Naukri', 'Indeed', 'Foundit'].includes(setupProvider.key) && (
                  <button type="button" onClick={saveProviderSetup} disabled={setupBusy} className="min-h-11 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white disabled:opacity-50">
                    {setupBusy ? 'Please wait...' : 'Save Configuration'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {jsearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-violet-500/30 bg-[#0F1E35] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#F1F5FF]">Configure JSearch</h2>
                <p className="mt-1 text-xs text-[#8899BB]">
                  Status: {jsearchConnected ? 'Connected' : jsearchConfigured ? 'Configured' : 'Not connected'}
                </p>
              </div>
              <button type="button" onClick={() => setJsearchOpen(false)} className="text-[#8899BB] hover:text-white" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <ol className="mt-4 list-decimal space-y-1 pl-5 text-xs text-[#A5B3CC]">
              <li>Visit <a className="text-violet-300 underline" href="https://rapidapi.com/" target="_blank" rel="noreferrer">RapidAPI</a>.</li>
              <li>Create or sign in to your RapidAPI account.</li>
              <li>Search for the JSearch API and subscribe to an available plan.</li>
              <li>Open the API endpoint documentation and copy X-RapidAPI-Key.</li>
              <li>Enter the key and host below, then test and save.</li>
            </ol>

            <div className="mt-5 space-y-4">
              <label className="block text-xs font-medium text-[#A5B3CC]">
                RapidAPI Key
                {jsearchConfigured && <span className="ml-2 text-[#8899BB]">Saved: {jsearchMasked}</span>}
                <div className="mt-1 flex">
                  <input
                    type={showJsearchKey ? 'text' : 'password'}
                    value={jsearchKey}
                    onChange={e => setJsearchKey(e.target.value)}
                    placeholder={jsearchConfigured ? 'Enter a new key to replace the saved key' : 'Enter RapidAPI key'}
                    className="min-h-11 min-w-0 flex-1 rounded-l-xl border border-[rgba(148,163,184,0.2)] bg-[#13223D] px-3 text-sm text-white outline-none"
                  />
                  <button type="button" onClick={() => setShowJsearchKey(v => !v)} className="flex min-h-11 items-center rounded-r-xl border border-l-0 border-[rgba(148,163,184,0.2)] px-3 text-[#A5B3CC]">
                    {showJsearchKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
              <label className="block text-xs font-medium text-[#A5B3CC]">
                RapidAPI Host
                <input
                  value={jsearchHost}
                  onChange={e => setJsearchHost(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#13223D] px-3 text-sm text-white outline-none"
                />
              </label>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setJsearchOpen(false)} className="min-h-11 rounded-xl border border-[rgba(148,163,184,0.2)] px-4 text-sm text-[#A5B3CC]">Cancel</button>
              <button type="button" onClick={testJSearch} disabled={jsearchBusy} className="min-h-11 rounded-xl border border-violet-500/50 px-4 text-sm text-violet-300 disabled:opacity-50">
                {jsearchBusy ? 'Please wait...' : 'Test Connection'}
              </button>
              <button type="button" onClick={saveJSearch} disabled={jsearchBusy} className="min-h-11 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white disabled:opacity-50">Save Configuration</button>
            </div>
          </div>
        </div>
      )}

      {/* URL Fetch Wizard */}
      <div className="min-w-0 bg-[#0F1E35] border border-cyan-500/30 rounded-xl p-4 space-y-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Globe size={16} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-[#F1F5FF]">Import from URL</h3>
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">Available</span>
        </div>
        <p className="text-xs text-[#8899BB]">
          Paste a job posting URL. The backend will fetch the page, extract contact emails,
          and pre-fill a hiring post for you to review and save.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={urlInput}
            onChange={e => {
              setUrlInput(e.target.value);
              setFetchResult(null);
              setSelectedEmail('');
            }}
            disabled={fetching}
            onKeyDown={e => e.key === 'Enter' && handleFetch()}
            type="url"
            placeholder="https://company.com/careers/job-posting"
            className="min-w-0 min-h-11 flex-1 bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={handleFetch}
            disabled={fetching}
            className="flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors sm:w-auto"
          >
            <Globe size={14} />
            {fetching ? 'Fetching...' : 'Fetch'}
          </button>
        </div>

        {fetchResult && (
          <div className="border border-cyan-500/20 rounded-xl p-4 space-y-3 bg-[#0A1628]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-cyan-300">Review extracted data</p>
              <button onClick={() => setFetchResult(null)} aria-label="Close extracted job details" className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-[#8899BB] hover:text-[#F1F5FF]">
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">Job Title *</label>
                <input value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className="w-full bg-[#0F1E35] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-cyan-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">Company Name *</label>
                <input value={company} onChange={e => setCompany(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full bg-[#0F1E35] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-cyan-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">Location</label>
                <input value={location} onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="w-full bg-[#0F1E35] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-cyan-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">Job Type</label>
                <input value={jobType} onChange={e => setJobType(e.target.value)}
                  placeholder="e.g. Full-time"
                  className="w-full bg-[#0F1E35] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-cyan-500" />
              </div>
            </div>

            {fetchResult.extractedEmails.length > 0 ? (
              <div>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">
                  Contact Email ({fetchResult.extractedEmails.length} found)
                </label>
                <select value={selectedEmail} onChange={e => setSelectedEmail(e.target.value)}
                  className="w-full bg-[#0F1E35] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-cyan-500">
                  <option value="">— Select email —</option>
                  {fetchResult.extractedEmails.map(e => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-yellow-400">No email addresses found on this page. You can add one manually in Hiring Posts.</p>
            )}

            {fetchResult.textSnippet && (
              <div>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">Job Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)}
                  rows={5} placeholder="Review or edit the extracted job description"
                  className="w-full bg-[#0F1E35] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-xs text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-cyan-500 resize-y" />
              </div>
            )}

            <button onClick={handleSavePost} disabled={saving}
              className="flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors sm:w-auto">
              <ArrowRight size={14} />
              {saving ? 'Saving...' : 'Save as Hiring Post'}
            </button>
          </div>
        )}
      </div>

      {/* Source cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            name: 'Manual Entry', status: 'available', icon: CheckCircle,
            color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20',
            description: 'Add hiring posts directly by typing job details.',
            action: 'Use Hiring Posts tab',
          },
          {
            name: 'Excel / CSV Import', status: 'available', icon: FileSpreadsheet,
            color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20',
            description: 'Import from a spreadsheet with columns: Title, Company, Email, Location.',
            action: 'Use Hiring Posts → Import',
          },
          {
            name: 'Image / Screenshot OCR', status: 'available', icon: Image,
            color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20',
            description: 'Extract job details from screenshots using browser OCR (Tesseract.js).',
            action: 'Use Hiring Posts → OCR Import',
          },
          {
            name: 'URL Fetch', status: 'available', icon: Globe,
            color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20',
            description: 'Paste a job posting URL to extract emails and text automatically.',
            action: 'Use the wizard above',
          },
          {
            name: 'LinkedIn Jobs API', status: 'unavailable', icon: Link2,
            color: 'text-[#8899BB]', bg: 'bg-[#13223D] border-[rgba(148,163,184,0.1)]',
            description: 'Requires LinkedIn Partner Program approval — not available to individual developers.',
            action: 'Requires LinkedIn Partner Program',
          },
          {
            name: 'Naukri.com API', status: 'unavailable', icon: Link2,
            color: 'text-[#8899BB]', bg: 'bg-[#13223D] border-[rgba(148,163,184,0.1)]',
            description: 'Naukri has no public API. Job data must be imported manually.',
            action: 'No public API available',
          },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.name} className={`border rounded-xl p-4 ${s.bg}`}>
              <div className="flex items-start gap-3">
                <Icon size={18} className={`${s.color} flex-shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-[#F1F5FF]">{s.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      s.status === 'available' ? 'bg-green-500/20 text-green-400' : 'bg-[#0F1E35] text-[#8899BB]'
                    }`}>
                      {s.status === 'available' ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                  <p className="text-xs text-[#8899BB] mb-1">{s.description}</p>
                  <p className="text-xs text-[#A5B3CC] font-medium">{s.action}</p>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      <div className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4">
        <p className="text-sm font-medium text-[#F1F5FF]">LinkedIn / Naukri fallback</p>
        <p className="text-xs text-[#8899BB] mt-1">
          If a site requires sign-in or blocks retrieval, paste the job text into a Hiring Post description
          or import a screenshot with OCR. Automated access to LinkedIn and Naukri is not attempted.
        </p>
        <button onClick={() => navigate('/job-automation/hiring-posts')}
          className="mt-3 min-h-11 w-full px-3 py-2 bg-[#13223D] hover:bg-[#1A2D4D] text-[#A5B3CC] rounded-lg text-xs font-medium transition-colors sm:w-auto">
          Open Hiring Posts (paste text or use screenshot OCR)
        </button>
      </div>
    </div>
  );
}
