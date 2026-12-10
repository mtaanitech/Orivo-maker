import { useEffect, useMemo, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { AppShell } from './components/layout/AppShell'
import { useVoiceStore } from './stores/voiceStore'
import { pushPersistedChoicesToRust } from './lib/rust-boot-sync'
import { OrivoclassDashboard } from './components/dashboard/OrivoclassDashboard'

function App() {
  const [dashboardRequested] = useState(() => new URLSearchParams(window.location.search).get('dashboard') === '1')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedView = params.get('view')
    if (requestedView === 'chat' || requestedView === 'create' || requestedView === 'models' || requestedView === 'settings') {
      void import('./stores/uiStore').then(({ useUIStore }) => {
        useUIStore.getState().setView(requestedView)
      })
    }

    if (window.__TAURI_INTERNALS__) {
      import('@tauri-apps/api/core').then(({ invoke }) => invoke('show_window').catch(() => {}))
      void pushPersistedChoicesToRust().catch(() => {})

      import('./stores/workflowStore').then(({ hydrateCivitaiApiKey }) => hydrateCivitaiApiKey().catch(() => {}))

      void (async () => {
        const { syncCustomModelDir } = await import('./lib/custom-model-dir')
        const { useSettingsStore: store } = await import('./stores/settingsStore')
        await syncCustomModelDir(store.getState().settings.hfDownloadPathOverride)
      })()

      void import('./lib/download-limit').then(({ startDownloadLimitSync }) => startDownloadLimitSync())
      void import('./lib/engine-idle-unload').then(({ startEngineIdleUnloadSync }) => startEngineIdleUnloadSync())
      void import('./lib/agent-core/agent-approval-sync').then(({ startApprovalGuardSync }) => startApprovalGuardSync()).catch(() => {})
      void import('./lib/engine-exit-notice').then(({ startEngineExitNotices }) => startEngineExitNotices())
      void import('./lib/remote-page-title').then(({ startRemotePageTitleSync }) => startRemotePageTitleSync())
      void import('./lib/clock-share-remote').then(({ startRemoteShareClockSync }) => startRemoteShareClockSync())
      void import('./stores/localApiStore').then(({ startLocalApiAtLaunch }) => startLocalApiAtLaunch()).catch(() => {})
      void import('./lib/remote-create-runner').then(({ startRemoteCreateRunner }) => startRemoteCreateRunner()).catch(() => {})
      void import('./lib/remote-engine-wake').then(({ startRemoteEngineWake }) => startRemoteEngineWake()).catch(() => {})
      void import('./lib/remote-chats-start').then(({ startRemoteChatsBridge }) => startRemoteChatsBridge()).catch(() => {})
      void import('./lib/watchers/runner').then(({ startWatcherRunner }) => startWatcherRunner()).catch(() => {})
      void import('./lib/remote-e2e').then(({ startRemoteForDeviceTests }) => startRemoteForDeviceTests()).catch(() => {})

      if (import.meta.env.VITE_LU_TEST_LOGIN === '1') {
        void import('./lib/test-login').then(({ runTestLogin }) => runTestLogin()).catch(() => {})
      }
    }

    import('./api/voice').then(({ initWhisperCheck, initTtsCheck, parakeetStatus }) => {
      initWhisperCheck().then(ok => useVoiceStore.getState().setSttAvailable(ok)).catch(() => {})
      parakeetStatus().then(s => useVoiceStore.getState().setParakeetReady(!!s?.installed)).catch(() => {})
      initTtsCheck().then(ok => useVoiceStore.getState().setTtsAvailable(ok)).catch(() => {})
    })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      {dashboardRequested ? <OrivoclassDashboard /> : <AppShell />}
    </MotionConfig>
  )
}

export default App
