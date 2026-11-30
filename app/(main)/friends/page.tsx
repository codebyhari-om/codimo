"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, Check, ChevronRight, Flame, Heart, Search, Send, Sparkles, Trophy, UserPlus, Users, X } from "lucide-react";
import {
  acceptFriendRequest,
  cancelFriendRequest,
  getFriendshipData,
  getFriendsLeaderboard,
  rejectFriendRequest,
  removeFriend,
  searchFriendUsers,
  sendFriendRequest,
} from "@/actions/friends";

type Profile = { userId: string; userName: string; userHandle: string | null; userImageSrc: string; points: number };
type Friend = Profile;
type Request = { profile: Profile; requestId: number };
type Tab = "Friends" | "Find friends" | "Requests" | "Leaderboard" | "Activity";
const tabs: Tab[] = ["Friends", "Find friends", "Requests", "Leaderboard", "Activity"];
const levelFromXp = (xp: number) => Math.max(1, Math.floor(xp / 500) + 1);
const handleOf = (p: Profile) => p.userHandle || p.userName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
const avatarOf = (p: Profile) => p.userImageSrc || "/mascot.svg";

export default function FriendsPage() {
  const [tab, setTab] = useState<Tab>("Friends");
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [incoming, setIncoming] = useState<Request[]>([]);
  const [outgoing, setOutgoing] = useState<Request[]>([]);
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [leaderboard, setLeaderboard] = useState<Profile[]>([]);
  const [cheered, setCheered] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");

  const refresh = async () => {
    const data = await getFriendshipData();
    setFriends(data.friends as Friend[]);
    setIncoming(data.incoming as Request[]);
    setOutgoing(data.outgoing as Request[]);
  };

  useEffect(() => {
    (async () => {
      try {
        await refresh();
        const board = await getFriendsLeaderboard();
        setLeaderboard(board as Profile[]);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load friends.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    let active = true;
    if (query.trim().length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchFriendUsers(query).then((results) => {
      if (active) setSearchResults(results as Profile[]);
    }).catch(() => {
      if (active) setMessage("Search failed. Please try again.");
    }).finally(() => {
      if (active) setSearching(false);
    });
    return () => { active = false; };
  }, [query]);

  const friendIds = useMemo(() => new Set(friends.map((f) => f.userId)), [friends]);
  const incomingIds = useMemo(() => new Set(incoming.map((r) => r.profile.userId)), [incoming]);
  const outgoingIds = useMemo(() => new Set(outgoing.map((r) => r.profile.userId)), [outgoing]);

  const runAction = async (fn: () => Promise<unknown>, successMessage?: string) => {
    setMessage("");
    try {
      await fn();
      await refresh();
      if (successMessage) setMessage(successMessage);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  const cheer = (id: string) => setCheered((prev) => prev.includes(id) ? prev : [...prev, id]);

  const card = (u: Profile, mode: "friend" | "search" | "incoming" | "outgoing") => {
    const xp = u.points ?? 0;
    return <div key={u.userId} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md sm:p-4">
      <img src={avatarOf(u)} alt={u.userName} className="h-14 w-14 shrink-0 rounded-2xl object-cover sm:h-16 sm:w-16" />
      <div className="min-w-0 flex-1"><p className="truncate font-bold text-slate-800">{u.userName}</p><p className="truncate text-sm text-slate-500">@{handleOf(u)}</p><div className="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold"><span className="rounded-full bg-violet-50 px-2 py-1 text-violet-600">Lv. {levelFromXp(xp)}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-amber-600">{xp.toLocaleString()} XP</span></div></div>
      {mode === "friend" && <div className="flex gap-1.5"><button onClick={() => cheer(u.userId)} className="shrink-0 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs font-bold text-green-700"><Heart className="mr-1 inline h-4 w-4" />{cheered.includes(u.userId) ? "Cheered" : "Cheer"}</button><button onClick={() => runAction(() => removeFriend(u.userId), "Friend removed.")} className="shrink-0 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-500" title="Remove friend"><X className="h-4 w-4" /></button></div>}
      {mode === "search" && <button onClick={() => runAction(() => sendFriendRequest(u.userId), "Friend request sent!")} disabled={friendIds.has(u.userId) || incomingIds.has(u.userId) || outgoingIds.has(u.userId)} className="shrink-0 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white disabled:bg-slate-200 disabled:text-slate-500">{friendIds.has(u.userId) ? <><Check className="mr-1 inline h-4 w-4" />Friends</> : incomingIds.has(u.userId) ? "Request received" : outgoingIds.has(u.userId) ? "Requested" : <><UserPlus className="mr-1 inline h-4 w-4" />Add</>}</button>}
      {mode === "incoming" && <div className="flex gap-1.5"><button onClick={() => runAction(() => acceptFriendRequest(u.requestId), "Request accepted!")} className="shrink-0 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white"><Check className="mr-1 inline h-4 w-4" />Accept</button><button onClick={() => runAction(() => rejectFriendRequest(u.requestId))} className="shrink-0 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-500"><X className="h-4 w-4" /></button></div>}
      {mode === "outgoing" && <button onClick={() => runAction(() => cancelFriendRequest(u.requestId))} className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500">Cancel</button>}
    </div>;
  };

  const empty = (title: string, text: string) => <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center"><Users className="mx-auto mb-3 h-8 w-8 text-slate-400" /><p className="font-bold text-slate-700">{title}</p><p className="mt-1 text-sm text-slate-500">{text}</p></div>;

  return <main className="mx-auto w-full max-w-5xl px-4 pb-12 sm:px-6">
    <header className="rounded-3xl bg-gradient-to-br from-green-600 via-green-500 to-emerald-400 p-5 text-white shadow-lg sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><div className="mb-2 flex items-center gap-2 text-sm font-bold text-green-50"><Users className="h-4 w-4" />CODING COMMUNITY</div><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Friends make learning fun.</h1><p className="mt-2 text-sm text-green-50 sm:text-base">Find learners, celebrate wins, and keep each other coding.</p></div><div className="flex gap-3"><div className="rounded-2xl bg-white/15 px-4 py-3"><p className="text-2xl font-black">{friends.length}</p><p className="text-xs font-semibold">Friends</p></div><div className="rounded-2xl bg-white/15 px-4 py-3"><p className="text-2xl font-black">{incoming.length}</p><p className="text-xs font-semibold">Requests</p></div></div></div></header>
    <nav className="mt-5 flex gap-2 overflow-x-auto pb-1">{tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${tab === t ? "bg-green-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{t}{t === "Requests" && incoming.length ? ` · ${incoming.length}` : ""}</button>)}</nav>
    {message && <div className="mt-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</div>}
    {loading && <div className="mt-8 text-center text-sm font-semibold text-slate-500">Loading your community…</div>}
    {!loading && tab === "Friends" && <section className="mt-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold text-slate-800">Your friends</h2><button onClick={() => setTab("Find friends")} className="text-sm font-bold text-green-700">Find more <ChevronRight className="inline h-4 w-4" /></button></div><div className="grid gap-3 sm:grid-cols-2">{friends.map((u) => card(u, "friend"))}</div>{!friends.length && empty("Your friend list is waiting", "Search for learners and send your first request.")}</section>}
    {!loading && tab === "Find friends" && <section className="mt-5"><h2 className="mb-3 text-xl font-extrabold text-slate-800">Discover learners</h2><div className="relative mb-4"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or username (2+ characters)..." className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100" /></div><div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><Sparkles className="h-4 w-4 text-amber-500" />Learners on Codimo</div>{searching && <p className="mb-3 text-sm text-slate-500">Searching…</p>}<div className="grid gap-3 sm:grid-cols-2">{searchResults.map((u) => card(u, "search"))}</div>{query.trim().length >= 2 && !searching && !searchResults.length && empty("No learners found", "Try a different name or username.")}{query.trim().length < 2 && empty("Search for learners", "Enter at least 2 characters to find people on Codimo.")}</section>}
    {!loading && tab === "Requests" && <section className="mt-5"><h2 className="mb-4 text-xl font-extrabold text-slate-800">Friend requests</h2>{incoming.length ? <div className="grid gap-3 sm:grid-cols-2">{incoming.map((r) => card(r.profile, "incoming"))}</div> : empty("All caught up!", "Incoming friend requests will appear here.")}<h3 className="mt-7 mb-3 font-extrabold text-slate-800">Sent requests</h3>{outgoing.length ? <div className="grid gap-3 sm:grid-cols-2">{outgoing.map((r) => card(r.profile, "outgoing"))}</div> : <p className="text-sm text-slate-500">You have no pending sent requests.</p>}</section>}
    {!loading && tab === "Leaderboard" && <section className="mt-5"><h2 className="mb-4 text-xl font-extrabold text-slate-800"><Trophy className="mr-2 inline h-5 w-5 text-amber-500" />Codimo leaderboard</h2><div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">{leaderboard.map((u, i) => <div key={u.userId} className="flex items-center gap-3 border-b border-slate-100 p-3 last:border-0 sm:p-4"><span className={`flex h-8 w-8 items-center justify-center rounded-full font-extrabold ${i === 0 ? "bg-amber-100 text-amber-700" : i === 1 ? "bg-slate-100 text-slate-600" : i === 2 ? "bg-orange-100 text-orange-700" : "text-slate-400"}`}>{i + 1}</span><img src={avatarOf(u)} alt="" className="h-11 w-11 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="font-bold text-slate-800">{u.userName}</p><p className="text-xs text-slate-500">Level {levelFromXp(u.points)} · @{handleOf(u)}</p></div><p className="font-extrabold text-amber-600">{u.points.toLocaleString()} XP</p></div>)}</div></section>}
    {!loading && tab === "Activity" && <section className="mt-5"><h2 className="mb-4 text-xl font-extrabold text-slate-800">Friend activity</h2>{empty("Activity feed is coming next", "We have connected friendships and requests. Activity events will be saved once the activity system is built.")}</section>}
    <div className="mt-6 rounded-2xl border border-green-100 bg-green-50 p-4 text-sm text-green-800"><Bell className="mr-2 inline h-4 w-4" />Friends, requests, search, and leaderboard are now database-connected. Cheers are currently local to this page.</div>
  </main>;
}
