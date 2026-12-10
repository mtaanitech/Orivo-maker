import { useMemo, useState } from 'react'
import { BarChart3, MessageSquare, Plus, Search, Settings, Sparkles, Box, Sun, Moon } from 'lucide-react'
import { useChatStore } from '../../stores/chatStore'
import { useModelStore } from '../../stores/modelStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useGenerationStore } from '../../stores/generationStore'
import type { View } from '../../stores/uiStore'

export function OrivoclassDashboard({ onNavigate }: { onNavigate: (view: View) => void }) {
  const conversations = useChatStore((s) => s.conversations)
  const createConversation = useChatStore((s) => s.createConversation)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const models = useModelStore((s) => s.models)
  const activeModel = useModelStore((s) => s.activeModel)
  const settings = useSettingsStore((s) => s.settings)
  const updateSettings = useSettingsStore((s) => s.updateSettings)
  const runs = useGenerationStore((s) => s.runs)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return conversations
    return conversations.filter((chat) =>
      chat.title.toLowerCase().includes(needle) ||
      chat.messages.some((message) => typeof message.content === 'string' && message.content.toLowerCase().includes(needle)),
    )
  }, [conversations, query])

  const goTo = (view: View) => onNavigate(view)
  const startChat = () => {
    if (!activeModel) {
      goTo('models')
      return
    }
    const id = createConversation(activeModel, '', 'lu')
    setActiveConversation(id)
    goTo('chat')
  }
  const openChat = (id: string) => {
    setActiveConversation(id)
    goTo('chat')
  }
  const toggleTheme = () => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
  const runningCount = Object.keys(runs).length

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-100 dark:bg-[#161616] text-gray-900 dark:text-gray-100">
      <div className="h-full flex flex-col">
        <header className="h-10 bg-gray-200 dark:bg-[#161616] border-b border-black/[0.04] dark:border-white/[0.05] flex items-center px-4">
          <div className="flex items-center gap-2 font-semibold"><span className="text-purple-600">Orivo</span><span>class</span></div>
          <nav className="ml-auto flex items-center gap-1" aria-label="Workspace">
            <button onClick={() => goTo('chat')} className="h-8 px-3 rounded-md text-xs hover:bg-white/70 dark:hover:bg-white/[0.07]">Chat</button>
            <button onClick={() => goTo('create')} className="h-8 px-3 rounded-md text-xs hover:bg-white/70 dark:hover:bg-white/[0.07]">Create</button>
            <button onClick={() => goTo('models')} className="h-8 px-3 rounded-md text-xs hover:bg-white/70 dark:hover:bg-white/[0.07]">Models</button>
            <button onClick={() => goTo('settings')} className="h-8 px-3 rounded-md text-xs hover:bg-white/70 dark:hover:bg-white/[0.07]">Settings</button>
            <button onClick={toggleTheme} className="h-8 w-8 rounded-md grid place-items-center hover:bg-white/70 dark:hover:bg-white/[0.07]" aria-label="Toggle theme">{settings.theme === 'dark' ? <Sun size={14}/> : <Moon size={14}/>}</button>
          </nav>
        </header>

        <main className="flex-1 overflow-auto p-4">
          <div className="mx-auto max-w-[1200px] space-y-4">
            <section className="rounded-2xl bg-gradient-to-br from-[#22212a] via-[#302e3c] to-[#60508f] p-7 text-white">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1 text-[10px]"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Workspace ready</div>
                <h1 className="mt-4 text-3xl font-bold tracking-tight">Welcome back.</h1>
                <p className="mt-2 text-sm text-gray-300">Continue a real conversation or start creating with the models installed in your workspace.</p>
                <div className="mt-5 flex gap-2"><button onClick={startChat} className="h-10 rounded-lg bg-violet-500 px-4 text-xs font-semibold hover:bg-violet-400">Start chatting</button><button onClick={() => goTo('create')} className="h-10 rounded-lg border border-white/10 bg-white/[0.07] px-4 text-xs font-semibold">Create with AI</button></div>
              </div>
            </section>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat icon={<MessageSquare size={15}/>} value={conversations.length} label="Conversations" />
              <Stat icon={<Sparkles size={15}/>} value={runningCount} label="Active runs" />
              <Stat icon={<Box size={15}/>} value={models.length} label="Installed models" />
              <Stat icon={<BarChart3 size={15}/>} value={activeModel ? 1 : 0} label="Active model" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_0.8fr] gap-3">
              <section className="rounded-xl border border-black/[0.05] dark:border-white/[0.07] bg-white dark:bg-[#1e1e1e] p-4">
                <div className="mb-3 flex items-center justify-between"><div><p className="text-[9px] font-bold tracking-widest text-gray-500">RECENT</p><h2 className="mt-1 text-sm font-semibold">Conversations</h2></div><button onClick={() => goTo('chat')} className="text-xs text-violet-600">View all</button></div>
                <label className="mb-3 flex h-9 items-center gap-2 rounded-lg border border-black/[0.06] dark:border-white/[0.08] px-3 text-gray-400"><Search size={14}/><input value={query} onChange={(e)=>setQuery(e.target.value)} className="w-full bg-transparent text-xs outline-none text-gray-900 dark:text-gray-100" placeholder="Search real conversations"/></label>
                <div className="space-y-1">{filtered.length ? filtered.slice(0,6).map(chat => (<button key={chat.id} onClick={()=>openChat(chat.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-white/[0.04]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10"><MessageSquare size={14}/></span><span className="min-w-0 flex-1"><b className="block truncate text-xs">{chat.title}</b><small className="text-[10px] text-gray-500">{chat.messages.length} messages</small></span></button>)) : <p className="py-10 text-center text-xs text-gray-500">No conversations found.</p>}</div>
              </section>

              <section className="rounded-xl border border-black/[0.05] dark:border-white/[0.07] bg-white dark:bg-[#1e1e1e] p-4">
                <p className="text-[9px] font-bold tracking-widest text-gray-500">QUICK START</p><h2 className="mt-1 text-sm font-semibold">Continue in your workspace</h2>
                <button onClick={startChat} className="mt-4 flex h-14 w-full items-center gap-3 rounded-lg border-b border-black/[0.05] text-left dark:border-white/[0.06]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10"><Plus size={15}/></span><span><b className="block text-xs">New chat</b><small className="text-[10px] text-gray-500">Create a real conversation</small></span></button>
                <button onClick={() => goTo('create')} className="flex h-14 w-full items-center gap-3 rounded-lg border-b border-black/[0.05] text-left dark:border-white/[0.06]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10"><Sparkles size={15}/></span><span><b className="block text-xs">Open Create</b><small className="text-[10px] text-gray-500">Use the image and video studio</small></span></button>
                <button onClick={() => goTo('settings')} className="flex h-14 w-full items-center gap-3 rounded-lg text-left"><span className="grid h-9 w-9 place-items-center rounded-lg bg-gray-100 text-gray-600 dark:bg-white/[0.07]"><Settings size={15}/></span><span><b className="block text-xs">Workspace settings</b><small className="text-[10px] text-gray-500">Manage app preferences</small></span></button>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number|string; label: string }) {
  return <article className="rounded-xl border border-black/[0.05] dark:border-white/[0.07] bg-white dark:bg-[#1e1e1e] p-4"><div className="mb-3 flex items-center justify-between text-violet-600"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 dark:bg-violet-500/10">{icon}</span><span className="text-[9px] text-gray-500">Live</span></div><strong className="text-2xl">{value}</strong><p className="mt-1 text-[11px] text-gray-500">{label}</p></article>
}
