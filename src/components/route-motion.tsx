"use client";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

const Navigation = createContext<
  | ((
      href: string,
      options: { replace?: boolean; scroll?: boolean },
    ) => boolean)
  | null
>(null);
const pathOf = (path: string) => path.replace(/\/$/, "") || "/";
function styleFor(from: string, to: string) {
  const [, market, section] = from.split("/");
  const [, nextMarket, nextSection] = to.split("/");
  if (from === "/") return "arrival";
  if (
    market !== nextMarket &&
    ["pe", "cl"].includes(market) &&
    ["pe", "cl"].includes(nextMarket)
  )
    return "market";
  if ([section, nextSection].includes("checkout")) return "checkout";
  if ([section, nextSection].includes("recetas")) return "recipe";
  if ([section, nextSection].includes("asesor-gourmet")) return "advisor";
  if ([section, nextSection].includes("producto")) return "product";
  if ([section, nextSection].includes("catalogo")) return "collection";
  return "default";
}

export default function Link(props: ComponentProps<typeof NextLink>) {
  const navigate = useContext(Navigation);
  return (
    <NextLink
      {...props}
      onNavigate={(event) => {
        props.onNavigate?.(event);
        if (
          typeof props.href === "string" &&
          navigate?.(props.href, {
            replace: props.replace,
            scroll: props.scroll,
          })
        )
          event.preventDefault();
      }}
    />
  );
}

export function RouteMotion({ children }: { children: ReactNode }) {
  const pathname = pathOf(usePathname());
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "leave" | "enter">("idle");
  const [style, setStyle] = useState("default");
  const current = useRef(pathname);
  const target = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const release = () => {
    if (timer.current) clearTimeout(timer.current);
    target.current = null;
    setPhase("idle");
  };
  useEffect(() => {
    if (current.current === pathname) return;
    const previous = current.current;
    current.current = pathname;
    if (timer.current) clearTimeout(timer.current);
    target.current = null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("idle");
      return;
    }
    setStyle(styleFor(previous, pathname));
    setPhase("enter");
    timer.current = setTimeout(() => setPhase("idle"), 420);
  }, [pathname]);
  useEffect(() => {
    function cancel() {
      if (timer.current) clearTimeout(timer.current);
      target.current = null;
      setPhase("idle");
    }
    window.addEventListener("popstate", cancel);
    return () => {
      window.removeEventListener("popstate", cancel);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  return (
    <Navigation.Provider
      value={(href, { replace, scroll }) => {
        if (
          !href.startsWith("/") ||
          href.startsWith("//") ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return false;
        const path = pathOf(new URL(href, location.href).pathname);
        if (path === pathname || !("animate" in HTMLElement.prototype))
          return false;
        if (timer.current) clearTimeout(timer.current);
        target.current = path;
        setStyle(styleFor(pathname, path));
        setPhase("leave");
        timer.current = setTimeout(() => {
          if (target.current !== path) return;
          if (replace) router.replace(href, { scroll });
          else router.push(href, { scroll });
          timer.current = setTimeout(release, 1400);
        }, 185);
        return true;
      }}
    >
      <div className="route-stage" data-phase={phase} data-composition={style}>
        {children}
      </div>
      <div
        className="route-curtain"
        data-phase={phase}
        data-composition={style}
        aria-hidden="true"
      >
        <span />
      </div>
    </Navigation.Provider>
  );
}
