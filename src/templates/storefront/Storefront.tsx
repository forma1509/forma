"use client";

import * as React from "react";
import type { SFActions, SFData, SFPage } from "./types";
import { themeFor } from "./types";
import { SFFooter, SFHeader } from "./shared";
import { HOMES } from "./homes";
import { CartPage, ProductPage, ShopPage } from "./pages";

export interface StorefrontProps {
  data: SFData;
  page: SFPage;
  productId?: string;
  cart: Record<string, number>;
  go: SFActions["go"];
  addToCart: SFActions["addToCart"];
}

/** A complete mini website, rendered at its natural size (desktop 1280px / phone 390px). */
export function Storefront({ data, page, productId, cart, go, addToCart }: StorefrontProps) {
  const th = themeFor(data.layout);
  const cartCount = Object.values(cart).reduce((s, q) => s + q, 0);
  const a: SFActions = { page, go, addToCart, cartCount };
  const Home = HOMES[data.layout];
  return (
    <div
      style={{
        background: th.bg,
        color: th.text,
        fontFamily: th.body,
        width: data.isPhone ? 390 : 1280,
        minHeight: data.isPhone ? 780 : 800,
      }}
      className="select-none"
    >
      <SFHeader d={data} a={a} th={th} />
      {page === "home" ? <Home d={data} a={a} th={th} /> : null}
      {page === "shop" ? <ShopPage d={data} a={a} th={th} /> : null}
      {page === "product" ? <ProductPage d={data} a={a} th={th} productId={productId} /> : null}
      {page === "cart" ? <CartPage d={data} a={a} th={th} cart={cart} /> : null}
      <SFFooter d={data} th={th} />
    </div>
  );
}

/**
 * Scales a fixed-width child down to the width of its container.
 * - `fixedHeight` (in container px): crops to a window; `scrollOnHover` pans the page.
 * - otherwise the wrapper grows to the scaled height of the content.
 */
export function ScaledViewport({
  baseWidth,
  children,
  aspect,
  scrollOnHover = false,
  className,
}: {
  baseWidth: number;
  children: React.ReactNode;
  /** width / height ratio of the visible window. Omit to show full height. */
  aspect?: number;
  scrollOnHover?: boolean;
  className?: string;
}) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(0);
  const [innerH, setInnerH] = React.useState(0);

  React.useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      setW(o.clientWidth);
      setInnerH(i.scrollHeight);
    });
    ro.observe(o);
    ro.observe(i);
    setW(o.clientWidth);
    setInnerH(i.scrollHeight);
    return () => ro.disconnect();
  }, []);

  const scale = w > 0 ? w / baseWidth : 0;
  const windowH = aspect ? w / aspect : innerH * scale;
  const travel = Math.max(0, innerH * scale - windowH);

  return (
    <div
      ref={outer}
      className={`group/viewport relative overflow-hidden ${className ?? ""}`}
      style={{ height: windowH || (aspect ? undefined : 0), aspectRatio: !w && aspect ? `${aspect}` : undefined }}
    >
      <div
        className="absolute left-0 top-0 transition-transform ease-in-out"
        style={
          {
            transitionDuration: scrollOnHover ? `${Math.min(9, 1.5 + travel / 220)}s` : "0s",
            ["--travel" as string]: `-${travel}px`,
          } as React.CSSProperties
        }
        data-scroll={scrollOnHover ? "1" : "0"}
      >
        <div
          ref={inner}
          style={{ width: baseWidth, transform: `scale(${scale})`, transformOrigin: "top left", visibility: scale ? "visible" : "hidden" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
