import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { usePage } from "../../content/ContentProvider";
import { SmartLink } from "../ui/SmartLink";

export function Navbar() {
  const site = usePage("site");
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (link: string) => link !== "/" && (pathname === link || pathname.startsWith(`${link}/`));

  return (
    <>
      {site.announcement.text ? (
        <p className="on-dark bg-brand px-5 py-2 text-center text-sm text-white">
          {site.announcement.link ? (
            <SmartLink to={site.announcement.link} className="underline underline-offset-4">
              {site.announcement.text}
            </SmartLink>
          ) : (
            site.announcement.text
          )}
        </p>
      ) : null}
      <header className="on-dark sticky top-0 z-40 border-b border-white/15 bg-ink text-white">
        <nav className="container flex min-h-[4.5rem] items-center justify-between gap-6" aria-label="Main">
          <Link to="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <img src="/logo-mark.png" alt="" width={44} height={44} className="rounded-md" />
            <span className="hidden sm:block lg:hidden xl:block">{site.brandName}</span>
            <span className="sm:hidden lg:block xl:hidden">{site.shortName}</span>
          </Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {site.navLinks.map((item, index) => (
              <li key={index}>
                <SmartLink
                  to={item.link}
                  aria-current={isCurrent(item.link) ? "page" : undefined}
                  className="block border-b-2 border-transparent px-3 py-2 text-white/75 hover:text-white aria-[current=page]:border-teal aria-[current=page]:text-white"
                >
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
          <SmartLink to={site.navButton.link} className="btn btn-teal hidden lg:inline-flex">
            {site.navButton.label}
          </SmartLink>
          <button
            className="btn border-white/40 bg-transparent px-3 text-white hover:border-white hover:bg-white/10 lg:hidden"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </nav>
        {open ? (
          <div id="mobile-menu" className="max-h-[calc(100dvh-4.5rem)] overflow-auto border-t border-white/15 lg:hidden">
            <ul className="container py-3">
              {site.navLinks.map((item, index) => (
                <li key={index} className="border-b border-white/15">
                  <SmartLink
                    to={item.link}
                    aria-current={isCurrent(item.link) ? "page" : undefined}
                    className="block py-3.5 text-lg aria-[current=page]:font-semibold aria-[current=page]:text-teal"
                  >
                    {item.label}
                  </SmartLink>
                </li>
              ))}
              <li className="py-4">
                <SmartLink to={site.navButton.link} className="btn btn-teal w-full">
                  {site.navButton.label}
                </SmartLink>
              </li>
            </ul>
          </div>
        ) : null}
      </header>
    </>
  );
}
