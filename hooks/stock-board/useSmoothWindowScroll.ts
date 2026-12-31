"use client";

import { useEffect } from "react";

const MIN_TOUCHPAD_DELTA = 20;

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

function hasScrollableParent(target: EventTarget | null, deltaY: number) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  let element: HTMLElement | null = target;

  while (element && element !== document.body && element !== document.documentElement) {
    const style = window.getComputedStyle(element);
    const canScrollY = /(auto|scroll|overlay)/.test(style.overflowY);

    if (canScrollY && element.scrollHeight > element.clientHeight + 1) {
      const canScrollDown = deltaY > 0 && element.scrollTop + element.clientHeight < element.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && element.scrollTop > 1;

      if (canScrollDown || canScrollUp) {
        return true;
      }
    }

    element = element.parentElement;
  }

  return false;
}

export function useSmoothWindowScroll() {
  useEffect(() => {
    let animationFrame: number | null = null;
    let targetScrollY = window.scrollY;

    const animateTo = (nextScrollY: number) => {
      const startScrollY = window.scrollY;
      const distance = nextScrollY - startScrollY;

      if (Math.abs(distance) < 0.5) {
        window.scrollTo({ top: nextScrollY });
        return;
      }

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }

      const startedAt = performance.now();
      const duration = Math.min(420, Math.max(150, Math.abs(distance) * 0.9));

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const easedProgress = 1 - Math.pow(1 - progress, 3);

        window.scrollTo({ top: startScrollY + distance * easedProgress });

        if (progress < 1) {
          animationFrame = window.requestAnimationFrame(tick);
          return;
        }

        window.scrollTo({ top: nextScrollY });
        animationFrame = null;
      };

      animationFrame = window.requestAnimationFrame(tick);
    };

    const onWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        isEditableTarget(event.target) ||
        hasScrollableParent(event.target, event.deltaY)
      ) {
        return;
      }

      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || Math.abs(event.deltaY) < MIN_TOUCHPAD_DELTA) {
        return;
      }

      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;

      if (maxScrollY <= 1) {
        return;
      }

      const deltaScale = event.deltaMode === 1 ? 28 : event.deltaMode === 2 ? window.innerHeight : 1;
      const currentTarget = animationFrame === null ? window.scrollY : targetScrollY;
      const nextScrollY = Math.min(maxScrollY, Math.max(0, currentTarget + event.deltaY * deltaScale));

      if (nextScrollY === currentTarget && Math.abs(window.scrollY - nextScrollY) < 1) {
        return;
      }

      event.preventDefault();
      targetScrollY = nextScrollY;
      animateTo(nextScrollY);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }

      window.removeEventListener("wheel", onWheel);
    };
  }, []);
}
