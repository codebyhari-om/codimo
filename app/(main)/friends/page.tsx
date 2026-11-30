"use client";

import { useMemo, useState } from "react";
import { Bell, Check, ChevronRight, Flame, Heart, Search, Send, Sparkles, Trophy, UserPlus, Users } from "lucide-react";

type DemoUser = { id: string; name: string; username: string; level: number; xp: number; streak: number; avatar: string; status: "online" | "recent" | "offline" };
const demoUsers: DemoUser[] = [
  { id: "1", name: "Aiko", username: "aiko_codes", level: 8, xp: 2450, streak: 12, avatar: "/avatars/aiko.svg", status: "online" },
  { id: "2", name: "Ren", username: "ren.py", level: 6, xp: 1820, streak: 7, avatar: "/avatars/ren.svg", status: "recent" },
  { id: "3", name: "Mika", username: "mikabyte", level: 5, xp: 1390, streak: 4, avatar: "/avatars/mika.svg", status: "online" },
  { id: "4", name: "Kaito", username: "kaito_dev", level: 10, xp: 3200, streak: 18, avatar: "/avatars/kaito.svg", status: "recent" },
  { id: "5", name: "Yuna", username: "yuna.learns", level: 4, xp: 980, streak: 3, avatar: "/avatars/yuna.svg", status: "offline" },
  { id: "6", name: "Sora", username: "sora_scripts", level: 7, xp: 2110, streak: 9, avatar: "/avatars/sora.svg", status: "online" },
];
const tabs = ["Friends", "Find friends", "Requests", "Leaderboard", "Activity"] as const;
type Tab = (typeof tabs)[number];

export default function FriendsPage() {
  const [tab, setTab] = useState<Tab>("Friends");
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState(["1", "3", "4"]);
  const [sent, setSent] = useState<string[]>([]);
  const [requests, setRequests] = useState(["2"]);
  const [cheered, setCheered] = useState<string[]>([]);
  const filtered = useMemo(() => demoUsers.filter((u) => u.name.toLowerCase().includes(query.toLowerCase()) || u.username.toLowerCase().includes(query.toLowerCase())), [query]);
  const friendUsers = demoUsers.filter((u) => friends.includes(u.id));
  const requestUsers = demoUsers.filter((u) => requests.includes(u.id));
  const ranking = [...demoUsers].sort((a, b) => b.xp - a.xp);
  const add = (id: string) => setSent((s) => s.includes(id) ? s : [...s, id]);
  const accept = (id: string) => { setRequests((r) => r.filter((x) => x !== id)); setFriends((f) => f.includes(id) ? f : [...f, id]); };
  const cheer = (id: string) => setCheered((c) => c.includes(id) ? c : [...c, id]);

  const card = (u: DemoUser, mode: "friend" | "search" | "request") => (
    <div key={u.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md sm:p-4">
      <div className="relative shrink-0"><img src={u.avatar} alt={u.name} className="h-14 w-14 rounded-2xl object-cover sm:h-16 sm:w-16" /><span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${u.status === "online" ? "bg-green-500" : u.status === "recent" ? "bg-amber-400" : "bg-slate-300"}`} /></div>
      <div className="min-w-0 flex-1"><p className="truncate font-bold text-slate-800">{u.name}</p><p className="truncate text-sm text-slate-500">@{u.username}</p><div className="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold"><span className="rounded-full bg-violet-50 px-2 py-1 text-violet-600">Lv. {u.level}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-amber-600">{u.xp.toLocaleString()} XP</span><span className="rounded-full bg-orange-50 px-2 py-1 text-orange-600"><Flame className="mr-1 inline h-3 w-3" />{u.streak}</span></div></div>
      {mode === "friend" && <button onClick={() => cheer(u.id)} className="shrink-0 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs font-bold text-green-700"><Heart className="mr-1 inline h-4 w-4" />{cheered.includes(u.id) ? "Cheered" : "Cheer"}</button>}
      {mode === "search" && <button onClick={() => add(u.id)} disabled={friends.includes(u.id) || sent.includes(u.id)} className="shrink-0 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white disabled:bg-slate-200 disabled:text-slate-500">{friends.includes(u.id) ? <><Check className="mr-1 inline h-4 w-4" />Friends</> : sent.includes(u.id) ? "Requested" : <><UserPlus className="mr-1 inline h-4 w-4" />Add</>}</button>}
      {mode === "request" && <button onClick={() => accept(u.id)} className="shrink-0 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white"><Check className="mr-1 inline h-4 w-4" />Accept</button>}
    </div>
  );
  const empty = (title: string, message: string) => <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center"><Users className="mx-auto mb-3 h-8 w-8 text-slate-400" /><p className="font-bold text-slate-700">{title}</p><p className="mt-1 text-sm text-slate-500">{message}</p></div>;

  return <main className="mx-auto w-full max-w-5xl px-4 pb-12 sm:px-6">
    <header className="rounded-3xl bg-gradient-to-br from-green-600 via-green-500 to-emerald-400 p-5 text-white shadow-lg sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><div className="mb-2 flex items-center gap-2 text-sm font-bold text-green-50"><Users className="h-4 w-4" />CODING COMMUNITY</div><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Friends make learning fun.</h1><p className="mt-2 text-sm text-green-50 sm:text-base">Find learners, celebrate wins, and keep each other coding.</p></div><div className="flex gap-3"><div className="rounded-2xl bg-white/15 px-4 py-3"><p className="text-2xl font-black">{friends.length}</p><p className="text-xs font-semibold">Friends</p></div><div className="rounded-2xl bg-white/15 px-4 py-3"><p className="text-2xl font-black">{requests.length}</p><p className="text-xs font-semibold">Requests</p></div></div></div></header>
    <nav className="mt-5 flex gap-2 overflow-x-auto pb-1">{tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${tab === t ? "bg-green-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{t}{t === "Requests" && requests.length ? ` · ${requests.length}` : ""}</button>)}</nav>
    {tab === "Friends" && <section className="mt-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold text-slate-800">Your friends</h2><button onClick={() => setTab("Find friends")} className="text-sm font-bold text-green-700">Find more <ChevronRight className="inline h-4 w-4" /></button></div><div className="grid gap-3 sm:grid-cols-2">{friendUsers.map((u) => card(u, "friend"))}</div>{!friendUsers.length && empty("Your friend list is waiting", "Find learners and send your first request.")}</section>}
    {tab === "Find friends" && <section className="mt-5"><h2 className="mb-3 text-xl font-extrabold text-slate-800">Discover learners</h2><div className="relative mb-4"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or username..." className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" /></div><div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><Sparkles className="h-4 w-4 text-amber-500" />Recommended demo learners</div><div className="grid gap-3 sm:grid-cols-2">{filtered.map((u) => card(u, "search"))}</div></section>}
    {tab === "Requests" && <section className="mt-5"><h2 className="mb-4 text-xl font-extrabold text-slate-800">Friend requests</h2>{requestUsers.length ? <div className="grid gap-3 sm:grid-cols-2">{requestUsers.map((u) => card(u, "request"))}</div> : empty("All caught up!", "Friend requests will appear here.")}</section>}
    {tab === "Leaderboard" && <section className="mt-5"><h2 className="mb-4 text-xl font-extrabold text-slate-800"><Trophy className="mr-2 inline h-5 w-5 text-amber-500" />Friends leaderboard</h2><div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">{ranking.map((u, i) => <div key={u.id} className="flex items-center gap-3 border-b border-slate-100 p-3 last:border-0 sm:p-4"><span className={`flex h-8 w-8 items-center justify-center rounded-full font-extrabold ${i === 0 ? "bg-amber-100 text-amber-700" : i === 1 ? "bg-slate-100 text-slate-600" : i === 2 ? "bg-orange-100 text-orange-700" : "text-slate-400"}`}>{i + 1}</span><img src={u.avatar} alt="" className="h-11 w-11 rounded-xl" /><div className="min-w-0 flex-1"><p className="font-bold text-slate-800">{u.name}</p><p className="text-xs text-slate-500">Level {u.level} · {u.streak}-day streak</p></div><p className="font-extrabold text-amber-600">{u.xp.toLocaleString()} XP</p></div>)}</div></section>}
    {tab === "Activity" && <section className="mt-5"><h2 className="mb-4 text-xl font-extrabold text-slate-800">Friend activity</h2><div className="space-y-3">{[["/avatars/kaito.svg","Kaito reached Level 10!","Achievement unlocked · 2 hours ago"],["/avatars/aiko.svg","Aiko completed a 7-day streak!","Streak milestone · Yesterday"],["/avatars/sora.svg","Sora earned 100 XP today.","Learning activity · Today"]].map(([avatar,text,detail]) => <div key={text} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"><img src={avatar} alt="" className="h-12 w-12 rounded-xl" /><div className="flex-1"><p className="font-bold text-slate-800">{text}</p><p className="text-sm text-slate-500">{detail}</p></div><Send className="h-4 w-4 text-green-500" /></div>)}</div></section>}
    <div className="mt-6 rounded-2xl border border-green-100 bg-green-50 p-4 text-sm text-green-800"><Bell className="mr-2 inline h-4 w-4" />Demo mode: these learners and interactions are local mock data. We will connect real friend requests to the database next.</div>
  </main>;
}