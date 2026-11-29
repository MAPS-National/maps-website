'use client'

import React, { useEffect, useState } from 'react'

import { cn } from '@/utilities/ui'

const slugify = (s: string): string =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'section'

type Item = { id: string; text: string }

/**
 * Sticky right-rail table of contents, opted into per page (Pages
 * `showTableOfContents`). On mount it scans the page's content column
 * ([data-toc-content]) for section headings (h2), scroll-spies them, and renders
 * only when there are at least three. It sits in flow beside the column (the page
 * template's flex row), so it never shifts content off the hero's left edge; below
 * xl it is hidden. IDs are assigned to anchorless headings so the links work.
 */
export const PageTOC: React.FC = () => {
  const [items, setItems] = useState<Item[]>([])
  const [active, setActive] = useState('')

  useEffect(() => {
    const content = document.querySelector('[data-toc-content]')
    if (!content) return

    const headings = Array.from(content.querySelectorAll('h2')).filter((h) =>
      h.textContent?.trim(),
    ) as HTMLElement[]
    if (headings.length < 3) return

    const seen = new Set<string>()
    const list: Item[] = headings.map((h) => {
      let id = h.id || slugify(h.textContent || '')
      while (seen.has(id)) id = `${id}-x`
      seen.add(id)
      h.id = id
      h.style.scrollMarginTop = '6rem'
      return { id, text: (h.textContent || '').trim() }
    })
    // Derived from a post-render DOM scan (heading text/positions), so it can
    // only run in an effect — not during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(list)

    // Active section = the last heading scrolled above the upper third of the
    // viewport. A throttled scroll listener keeps it current at every position
    // (an IntersectionObserver only fires on crossings, so it goes stale in the
    // gaps between headings).
    let raf = 0
    const recompute = () => {
      const line = window.innerHeight * 0.3
      let current = list[0].id
      for (const h of headings) if (h.getBoundingClientRect().top < line) current = h.id
      setActive(current)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(recompute)
    }
    recompute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  if (items.length < 3) return null

  // In-flow rail column (full column height, so the nav can stick while the
  // page scrolls), starting level with the first block.
  return (
    <aside className="my-16 hidden w-60 shrink-0 xl:block">
      <nav aria-label="On this page" className="sticky top-28">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-content-secondary">
          On this page
        </p>
        <ul className="space-y-1 border-l border-border">
          {items.map((it) => (
            <li key={it.id}>
              <a
                className={cn(
                  '-ml-px block border-l-2 py-1 pl-4 text-sm leading-snug transition-colors',
                  active === it.id
                    ? 'border-primary font-medium text-primary'
                    : 'border-transparent text-content-secondary hover:border-content-secondary hover:text-content',
                )}
                href={`#${it.id}`}
              >
                {it.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
