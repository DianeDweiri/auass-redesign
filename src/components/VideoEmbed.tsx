type Src = { kind: "iframe"; src: string; tall?: boolean } | { kind: "file"; src: string };

export function parseVideo(url: string): Src | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== "https:") return null;
  const h = u.hostname.replace(/^(www\.|m\.)/, "");
  const p = u.pathname;

  if (/\.(mp4|webm|mov)$/i.test(p)) return { kind: "file", src: u.href };

  if (h === "youtu.be" || h === "youtube.com") {
    const id = h === "youtu.be" ? p.slice(1) : u.searchParams.get("v") ?? p.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/)?.[1];
    if (id && /^[\w-]{6,}$/.test(id)) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}`, tall: p.startsWith("/shorts/") };
  }
  if (h === "vimeo.com") {
    const id = p.match(/\/(\d+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
  }
  if (h === "instagram.com") {
    const m = p.match(/^\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
    if (m) return { kind: "iframe", src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, tall: true };
  }
  if (h === "facebook.com" || h === "fb.watch")
    return { kind: "iframe", src: `https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(u.href)}` };
  if (h === "tiktok.com") {
    const id = p.match(/\/video\/(\d+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://www.tiktok.com/embed/v2/${id}`, tall: true };
  }
  return null;
}

export default function VideoEmbed({ url }: { url: string }) {
  const v = parseVideo(url);
  if (!v) return <a href={url} target="_blank" rel="noopener noreferrer" className="text-amber-300 underline break-all">{url}</a>;
  if (v.kind === "file")
    return <video src={v.src} controls playsInline preload="metadata" className="my-6 w-full rounded-2xl border border-white/10 bg-black" />;
  return (
    <div className={v.tall ? "mx-auto my-6 h-[640px] w-full max-w-[400px] overflow-hidden rounded-2xl border border-white/10 bg-black"
                           : "my-6 aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black"}>
      <iframe src={v.src} title="video" loading="lazy" allowFullScreen className="h-full w-full border-0"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
    </div>
  );
}
