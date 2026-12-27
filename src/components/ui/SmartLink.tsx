import type { AnchorHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import { safeHref } from "../../lib/url";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string };

/** Link whose address comes from the CMS: routes internally, opens the web in a new tab, drops unsafe schemes. */
export function SmartLink({ to, children, ...props }: Props) {
  const href = safeHref(to);
  if (!href) return null;
  if (href.startsWith("/")) {
    return (
      <Link to={href} {...props}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/i.test(href);
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
      {children}
    </a>
  );
}
