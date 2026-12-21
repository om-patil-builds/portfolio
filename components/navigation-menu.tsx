"use client";

import { useEffect, useRef, useState } from "react";
import { navigation } from "@/content/portfolio";

export function NavigationMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  function open() {
    setSearch("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return <><button className="menu-trigger" onClick={open} aria-label="Open navigation menu"><span>Menu</span><kbd>⌘ K</kbd></button>
    <dialog ref={dialog} className="menu-dialog" aria-label="Site navigation">
      <div className="panel-line"><label htmlFor="menu-search">Find a section</label><button onClick={() => dialog.current?.close()} aria-label="Close menu">✕</button></div>
      <input id="menu-search" type="search" value={search} onChange={e => setSearch(e.target.value)} />
      <nav>{navigation.filter(item => item.label.toLowerCase().includes(search.toLowerCase())).map(item =>
        <a key={item.href} href={item.href} onClick={() => dialog.current?.close()}>{item.label} ↗</a>)}</nav>
    </dialog></>;
}
