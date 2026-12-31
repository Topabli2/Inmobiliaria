import { INSTAGRAM_URL, FACEBOOK_URL, whatsappContactUrl } from "@/lib/social";

const base = "rounded-full px-4 py-2 text-sm font-semibold text-white hover:opacity-90";

export default function SocialLinks() {
  const links = [
    ["WhatsApp", whatsappContactUrl(), "bg-green-700"],
    ["Instagram", INSTAGRAM_URL, "bg-pink-700"],
    ["Facebook", FACEBOOK_URL, "bg-blue-700"],
  ].filter(([, url]) => url);

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {links.map(([name, url, color]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={`${base} ${color}`}>
          {name}
        </a>
      ))}
    </div>
  );
}
