"use client";

import { useEffect, useState } from "react";
import { initSfxFromStorage, isMuted, setMuted, sfx } from "@/lib/sfx";
import { Volume2, VolumeX } from "lucide-react";

export function SfxToggle() {
  const [mute, setMute] = useState(false);

  useEffect(() => {
    initSfxFromStorage();
    setMute(isMuted());
  }, []);

  return (
    <button
      type="button"
      title={mute ? "打开音效" : "关闭音效"}
      onClick={() => {
        const next = !mute;
        setMuted(next);
        setMute(next);
        if (!next) sfx.click();
      }}
      className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
    >
      {mute ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </button>
  );
}
