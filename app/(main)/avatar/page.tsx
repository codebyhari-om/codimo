"use client";

import { useMemo, useState } from "react";
import { AVATAR_ASSET_SLOTS, AVATAR_MODEL_DIRECTORY, AVATAR_TEXTURE_DIRECTORY } from "@/lib/avatar-config";
import { Check, Lock, Sparkles, Shirt, Palette, Star, RotateCcw, Scissors, Eye, Gem, Image as ImageIcon } from "lucide-react";

type Collection = { id: string; title: string; subtitle: string; theme: string; characters: string[]; icon: string; progress: string; available: boolean };
const collections: Collection[] = [
  { id: "originals", title: "Codimo Originals", subtitle: "Meet the Codimo crew", theme: "from-violet-500 to-fuchsia-500", characters: ["Aiko", "Ren", "Mika", "Kaito", "Hana", "Arjun"], icon: "✦", progress: "6 characters", available: true },
  { id: "ninja", title: "Ninja Legends", subtitle: "The way of the ninja", theme: "from-orange-500 to-rose-500", characters: ["Blaze Ninja", "Shadow Ninja", "Rose Ninja", "Mask Master", "Moon Ninja", "Storm Ninja"], icon: "🍥", progress: "6 characters", available: true },
  { id: "sorcerers", title: "Cursed Energy", subtitle: "Unleash your inner power", theme: "from-indigo-500 to-blue-500", characters: ["Limitless", "Cursed Student", "Shadow Summoner", "Straw Doll", "Mystic", "Spirit Hunter"], icon: "✴", progress: "6 characters", available: true },
  { id: "pirates", title: "Grand Adventure", subtitle: "Set sail for knowledge", theme: "from-cyan-500 to-sky-500", characters: ["Captain", "Swordsman", "Navigator", "Cook", "Doctor", "Rogue"], icon: "☠", progress: "6 characters", available: true },
  { id: "saiyans", title: "Cosmic Warriors", subtitle: "Power up your learning", theme: "from-amber-500 to-red-500", characters: ["Star Fighter", "Proud Warrior", "Young Hero", "Time Traveler", "Green Guardian", "Legend"], icon: "⚡", progress: "6 characters", available: true },
  { id: "coming", title: "More universes", subtitle: "New themes coming soon", theme: "from-slate-500 to-slate-700", characters: ["Demon Hunters", "Titan Scouts", "Hero Academy", "Soul Reapers"], icon: "＋", progress: "Coming soon", available: false },
];
const avatarEmoji = ["🧑🏻‍💻", "👩🏻‍🎨", "🧑🏽‍🔬", "👨🏼‍🚀", "👩🏻‍💻", "🧑🏽‍🎮"];
const customOptions = {
  body: { label: "Body", icon: Sparkles, options: ["Slim", "Athletic", "Average", "Tall", "Petite"] },
  hair: { label: "Hair", icon: Scissors, options: ["Short", "Long", "Spiky", "Ponytail", "Bob", "Curly", "Wavy", "Twin tails"] },
  face: { label: "Face", icon: Sparkles, options: ["Soft", "Sharp", "Round", "Chibi", "Heroic"] },
  eyes: { label: "Eyes", icon: Eye, options: ["Calm", "Bright", "Focused", "Cute", "Mystic", "Sharp"] },
  outfit: { label: "Outfit", icon: Shirt, options: ["Casual", "Hoodie", "Ninja", "School", "Techwear", "Robotics"] },
  top: { label: "Top", icon: Shirt, options: ["T-shirt", "Sweater", "Jacket", "Uniform", "Armor", "Lab coat"] },
  bottom: { label: "Bottom", icon: Shirt, options: ["Jeans", "Joggers", "Shorts", "Skirt", "Cargo pants"] },
  shoes: { label: "Shoes", icon: Star, options: ["Sneakers", "Boots", "High tops", "Sandals", "Formal"] },
  accessory: { label: "Accessories", icon: Gem, options: ["None", "Glasses", "Headphones", "Cap", "Mask", "Goggles", "Scarf"] },
  colors: { label: "Colors", icon: Palette, options: ["Violet", "Blue", "Pink", "Green", "Orange", "Black", "White", "Red"] },
  background: { label: "Background", icon: ImageIcon, options: ["Studio", "Neon", "Cherry blossom", "Space", "Cyber city", "Classroom"] },
};
type CustomTab = keyof typeof customOptions;
const defaults: Record<CustomTab, string> = { body: "Average", hair: "Short", face: "Soft", eyes: "Bright", outfit: "Hoodie", top: "Jacket", bottom: "Jeans", shoes: "Sneakers", accessory: "Headphones", colors: "Violet", background: "Neon" };

export default function AvatarPage() {
  const [active, setActive] = useState("originals");
  const [selected, setSelected] = useState("Aiko");
  const [owned] = useState<string[]>(["Aiko"]);
  const [activeAvatar, setActiveAvatar] = useState("Aiko");
  const [customTab, setCustomTab] = useState<CustomTab>("hair");\n  const [pose, setPose] = useState("Idle");\n  const [view, setView] = useState("Front");\n  const [savedNotice, setSavedNotice] = useState(false);
  const [choices, setChoices] = useState<Record<CustomTab, string>>(defaults);
  const current = useMemo(() => collections.find(c => c.id === active) ?? collections[0], [active]);
  const selectCollection = (id: string) => { setActive(id); const col = collections.find(c => c.id === id); if (col?.characters[0]) setSelected(col.characters[0]); };
  const isOwned = owned.includes(selected);
  const choose = (category: CustomTab, option: string) => setChoices(prev => ({ ...prev, [category]: option }));
  const reset = () => { setChoices(defaults); setPose("Idle"); setView("Front"); setSavedNotice(false); };\n  const randomize = () => { const next = Object.fromEntries(Object.entries(customOptions).map(([key, item]) => [key, item.options[Math.floor(Math.random() * item.options.length)]])) as Record<CustomTab, string>; setChoices(next); setSavedNotice(false); };\n  const savePreview = () => { setSavedNotice(true); };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10">
      <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-600 p-6 text-white shadow-lg md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-purple-100">Learn • Level up • Collect • Customize</p><h1 className="text-3xl font-black md:text-4xl">Avatar Universe</h1><p className="mt-2 max-w-xl text-purple-100">Choose your character, explore themed collections, and make your learning journey yours.</p></div>
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur"><Sparkles className="mx-auto mb-1 h-6 w-6" /><p className="text-xs font-semibold">Collection</p><p className="text-2xl font-black">1 / 36</p></div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-4 flex flex-wrap gap-2">{collections.map(c => <button key={c.id} onClick={() => selectCollection(c.id)} className={"rounded-full px-4 py-2 text-sm font-bold transition " + (active===c.id ? "bg-violet-600 text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}>{c.icon} {c.title}</button>)}</div>
          <section className="rounded-3xl border bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-extrabold text-slate-800">{current.title}</h2><p className="text-sm text-slate-500">{current.subtitle}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{current.progress}</span></div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{current.characters.map((name, i) => { const unlocked = active === "originals" && i === 0; return <button key={name} onClick={() => setSelected(name)} className={"group relative overflow-hidden rounded-2xl border p-3 text-left transition hover:-translate-y-1 hover:shadow-md " + (selected===name ? "border-violet-400 ring-2 ring-violet-200" : "border-slate-200")}><div className={"flex aspect-square items-center justify-center rounded-xl bg-gradient-to-br " + current.theme + " text-6xl"}>{avatarEmoji[i % avatarEmoji.length]}</div><div className="mt-3 flex items-center justify-between gap-2"><span className="truncate font-bold text-slate-800">{name}</span>{unlocked ? <Check className="h-4 w-4 text-green-500"/> : <Lock className="h-4 w-4 text-slate-400"/>}</div><p className="mt-1 text-xs text-slate-500">{unlocked ? "Unlocked" : "Unlock with XP"}</p></button>; })}</div>
            {!current.available && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">This collection is planned for a future update.</p>}
          </section>
        </div>
        <aside className="h-fit rounded-3xl border bg-white p-4 shadow-sm">
          <div className="rounded-2xl bg-gradient-to-br from-violet-100 via-fuchsia-100 to-purple-200 p-5 text-center">
            <div className="mx-auto flex h-48 flex-col items-center justify-center rounded-2xl bg-white/60 text-7xl"><span>{avatarEmoji[Math.max(0, current.characters.indexOf(selected)) % avatarEmoji.length]}</span><span className="mt-2 rounded-full bg-violet-200/80 px-3 py-1 text-xs font-bold text-violet-800">{choices.outfit} • {choices.colors}</span><span className="mt-1 text-[10px] font-semibold text-violet-600">{pose} pose · {view} view</span></div>\n            <div className="mt-2 flex justify-center gap-1"><button onClick={()=>setView("Front")} className={"rounded-full px-2 py-1 text-[10px] font-bold "+(view==="Front"?"bg-violet-600 text-white":"bg-white text-violet-600")}>Front</button><button onClick={()=>setView("Side")} className={"rounded-full px-2 py-1 text-[10px] font-bold "+(view==="Side"?"bg-violet-600 text-white":"bg-white text-violet-600")}>Side</button><button onClick={()=>setView("Back")} className={"rounded-full px-2 py-1 text-[10px] font-bold "+(view==="Back"?"bg-violet-600 text-white":"bg-white text-violet-600")}>Back</button></div>
            <p className="mt-3 text-lg font-extrabold text-slate-800">{selected}</p><p className="text-sm text-slate-500">{isOwned ? "Your active avatar" : "Preview • not unlocked"}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">{Object.entries(choices).map(([k,v])=><span key={k} className="rounded-full bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-700">{k}: {v}</span>)}</div>
          </div>
          <button disabled={!isOwned} onClick={() => setActiveAvatar(selected)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"><Check className="h-4 w-4"/>{activeAvatar===selected ? "Active avatar" : "Set as my avatar"}</button>
          <section className="mt-5 rounded-2xl border border-violet-100 p-3">
            <div className="mb-3 flex items-center justify-between"><h3 className="font-extrabold text-slate-800">Avatar Creator</h3><div className="flex gap-1"><button onClick={randomize} title="Randomize" className="rounded-lg border p-1.5 text-slate-500 hover:bg-slate-50"><Sparkles className="h-4 w-4"/></button><button onClick={reset} title="Reset" className="rounded-lg border p-1.5 text-slate-500 hover:bg-slate-50"><RotateCcw className="h-4 w-4"/></button></div></div>
            <div className="grid grid-cols-3 gap-1.5">{Object.entries(customOptions).map(([key,item])=>{const Icon=item.icon;return <button key={key} onClick={()=>setCustomTab(key as CustomTab)} className={"rounded-xl p-2 text-xs font-bold " +(customTab===key?"bg-violet-600 text-white":"bg-slate-100 text-slate-600")}><Icon className="mx-auto mb-1 h-4 w-4"/>{item.label}</button>})}</div>
            <div className="mt-3"><p className="mb-2 text-xs font-semibold text-slate-500">Choose {customOptions[customTab].label.toLowerCase()}</p><div className="flex flex-wrap gap-2">{customOptions[customTab].options.map(option=><button key={option} onClick={()=>choose(customTab,option)} className={"rounded-full border px-3 py-1.5 text-xs font-semibold "+(choices[customTab]===option?"border-violet-500 bg-violet-50 text-violet-700":"border-slate-200 text-slate-600 hover:bg-slate-50")}>{choices[customTab]===option&&<Check className="mr-1 inline h-3 w-3"/>}{option}</button>)}</div></div>
            <div className="mt-3 rounded-xl border border-dashed border-violet-300 bg-violet-50 p-3">
              <p className="text-xs font-bold text-violet-800">3D model integration prepared</p>
              <p className="mt-1 text-xs text-violet-700">Customization selections are organized for model-part swapping. Real visual changes will activate when Codimo's base model and modular assets are added.</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] font-medium text-violet-700">
                <span className="rounded bg-white/70 p-1.5">Base model slot: {AVATAR_ASSET_SLOTS.baseModel ? "Ready" : "Waiting for model"}</span>
                <span className="rounded bg-white/70 p-1.5">Hair parts: {Object.keys(AVATAR_ASSET_SLOTS.hairModels).length}</span>
                <span className="rounded bg-white/70 p-1.5">Outfit parts: {Object.keys(AVATAR_ASSET_SLOTS.outfitModels).length}</span>
                <span className="rounded bg-white/70 p-1.5">Accessory parts: {Object.keys(AVATAR_ASSET_SLOTS.accessoryModels).length}</span>
              </div>
              <p className="mt-2 text-[10px] text-violet-600">Asset folders: {AVATAR_MODEL_DIRECTORY} and {AVATAR_TEXTURE_DIRECTORY}</p>
            </div>
          </section>
          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><Star className="mr-1 inline h-4 w-4"/> Earn XP from lessons to unlock characters and cosmetics.</div>
        </aside>
      </div>
    </div>
  );
}
