import { useEffect, useRef, useState } from 'react'

/**
 * "Upoznaj tihe heroje" — Tihi heroji slider.
 * Dots switch hero (and it moves on by itself every few seconds): the name and
 * story change with the same line mask animation as the rest of the site, the
 * photo wipes in from the bottom.
 *
 * Neda Petrović is from the design. The other heroes are EXAMPLES written for
 * the demo; the photos are donor photos from the file. Replace with real
 * heroes before launch.
 */

type Hero = { name: string; text: string; image: string; pos: string }

const HEROES: Hero[] = [
  {
    name: 'Neda Petrović',
    text: 'Tihi heroji su ljudi poput tebe. Ljudi koji izdvoje vreme da pomognu nekome koga možda nikada neće upoznati. Ovde njihove priče susreću priče ljudi kojima krv pomaže.',
    image: './assets/hero-neda.jpg',
    pos: '50% 30%',
  },
  // EXAMPLES — names and stories written for the demo, replace with real heroes
  {
    name: 'Jelena Marković',
    text: 'Krv daje od svoje osamnaeste godine, četiri puta godišnje. Kaže da je pola sata vremena najmanje što može da pokloni nekome ko se upravo bori za oporavak.',
    image: './assets/imgRectangle36.jpg',
    pos: '40% 50%',
  },
  {
    name: 'Marko Jovanović',
    text: 'Prvi put je dao krv kada je njegovom ocu bila potrebna transfuzija. Od tada dolazi redovno, jer zna koliko je važno da krv bude tu kada je najpotrebnija.',
    image: './assets/imgRectangle32.jpg',
    pos: '30% 50%',
  },
  {
    name: 'Dragan Ilić',
    text: 'Na terensku akciju u svom mestu dolazi već petnaest godina. Uvek povede bar još jednog prijatelja, jer zna da svaka jedinica nekome znači sigurnost.',
    image: './assets/imgRectangle26.jpg',
    pos: '42% 50%',
  },
  {
    name: 'Ana Kovač',
    text: 'Krv je počela da daje kada je saznala koliko je potrebna mladim majkama posle porođaja. Danas je redovna davateljka i nagovara koleginice da joj se pridruže.',
    image: './assets/imgRectangle11.jpg',
    pos: '28% 40%',
  },
]

const IMG_IN = 900
const AUTO_MS = 6000

const vw = { fontVariationSettings: '"wdth" 100' } as const

/** text link with a dark round arrow, used under both columns of the Tihi heroji card */
export function ArrowLink({ label, mobile = false }: { label: string; mobile?: boolean }) {
  return (
    <div className="flex items-center gap-[18px] cursor-pointer w-fit">
      <p data-reveal-auto className={`font-['DM_Sans_Variable'] font-normal leading-[normal] text-[#483434] whitespace-nowrap ${mobile ? 'text-[16px]' : 'text-[18px]'}`}>{label}</p>
      <span data-rv aria-hidden className="inline-flex items-center justify-center size-[20px] rounded-full bg-[#483434] shrink-0">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1 5h7.5M5.5 2 8.5 5l-3 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
    </div>
  )
}

export default function HeroSlider({ mobile = false }: { mobile?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const textRefs = useRef<(HTMLDivElement | null)[]>([])
  const imgRefs = useRef<(HTMLDivElement | null)[]>([])
  const indexRef = useRef(0)
  const startedRef = useRef(false)
  const timerRef = useRef(0)
  const [active, setActive] = useState(0)

  const show = (next: number, animateImage: boolean) => {
    const prev = indexRef.current
    indexRef.current = next
    setActive(next)
    textRefs.current.forEach((el, i) => {
      if (el) el.dataset.state = i === next ? 'active' : i < next ? 'past' : 'next'
    })
    imgRefs.current.forEach((el, i) => {
      if (!el) return
      el.style.zIndex = i === next ? '2' : i === prev ? '1' : '0'
      el.style.visibility = i === next || i === prev ? 'visible' : 'hidden'
    })
    const img = imgRefs.current[next]
    if (img && animateImage && prev !== next) {
      img.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
        duration: IMG_IN,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    }
  }

  const schedule = () => {
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      show((indexRef.current + 1) % HEROES.length, true)
      schedule()
    }, AUTO_MS)
  }

  const goTo = (i: number) => {
    if (!startedRef.current || i === indexRef.current) return
    show(i, true)
    schedule()
  }

  useEffect(() => {
    // first hero: only the photo is shown until the section is in view, then its text reveals
    imgRefs.current.forEach((el, i) => {
      if (el) el.style.visibility = i === 0 ? 'visible' : 'hidden'
    })
    // start once the section is in view AND the text has been split into lines,
    // so the first hero reveals with the same line animation as the rest of the page
    let inView = false
    const start = () => {
      if (startedRef.current || !inView || !document.getElementById('root')?.classList.contains('reveal-ready')) return
      startedRef.current = true
      // one frame later, so the split lines start from their hidden position
      requestAnimationFrame(() => {
        show(0, false)
        schedule()
      })
    }
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting
        start()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(rootRef.current!)
    window.addEventListener('reveal:split', start)
    return () => {
      io.disconnect()
      window.removeEventListener('reveal:split', start)
      window.clearTimeout(timerRef.current)
    }
  }, [])

  const dots = (
    <div data-rv className="flex items-center gap-[8px] shrink-0" role="tablist" aria-label="Tihi heroji">
      {HEROES.map((h, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === active}
          aria-label={h.name}
          onClick={() => goTo(i)}
          className={`h-[8px] rounded-full p-0 border-0 cursor-pointer transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            i === active ? 'w-[44px] bg-[#483434]' : 'w-[8px] bg-[#483434]/15 hover:bg-[#483434]/30'
          }`}
        />
      ))}
    </div>
  )

  const photos = (cls: string) => (
    <div data-rv className={`relative overflow-hidden shrink-0 ${cls}`}>
      {HEROES.map((h, i) => (
        <div key={i} ref={(el) => (imgRefs.current[i] = el)} aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute inset-0 size-full max-w-none object-cover" style={{ objectPosition: h.pos }} src={h.image} />
        </div>
      ))}
    </div>
  )

  const texts = (mobileText: boolean) =>
    HEROES.map((h, i) => (
      <div
        key={i}
        ref={(el) => (textRefs.current[i] = el)}
        data-state="next"
        className={`step col-1 row-1 [word-break:break-word] flex flex-col font-normal items-start justify-end relative ${mobileText ? 'gap-[8px]' : 'gap-[18px]'}`}
      >
        <p className={`font-['Archivo_Variable'] font-light leading-[1.2] text-[#483434] tracking-[-0.72px] w-full ${mobileText ? 'text-[24px]' : 'text-[28px]'}`} style={vw}>
          {h.name}
        </p>
        <p className={`font-['DM_Sans_Variable'] opacity-60 text-[#483434] text-[18px] tracking-[-0.09px] w-full ${mobileText ? 'leading-[1.35]' : 'leading-[1.3]'}`}>{h.text}</p>
      </div>
    ))

  const heading = (size: string) => (
    <p
      className={`[word-break:break-word] font-['Archivo_Variable'] font-light leading-[1.2] text-[#483434] tracking-[-0.72px] ${size}`}
      data-reveal-auto
      style={vw}
    >
      Upoznaj tihe heroje
    </p>
  )

  if (mobile) {
    return (
      <div ref={rootRef} data-reveal-manual className="flex flex-col items-start relative shrink-0 w-full" data-node-id="351:1165">
        <div className="w-full">{heading('text-[28px]')}</div>
        {photos('mt-[16px] w-full h-[220px] rounded-[12px] [clip-path:inset(0_round_12px)]')}
        <div className="grid items-start w-full mt-[16px] pt-[14px] border-t border-[#e6e2d6]">{texts(true)}</div>
        <div className="mt-[28px]">{dots}</div>
        <div className="w-full mt-[12px] pt-[24px] border-t border-[#e6e2d6]">
          <ArrowLink label="Upoznaj tihe heroje" mobile />
        </div>
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      data-reveal-manual
      className="grid grid-cols-[361px_203px] grid-rows-[auto_250px_auto] gap-x-[126px] relative shrink-0"
      data-node-id="503:279"
    >
      <div className="col-1 row-1 pb-[28px] border-b border-[#e6e2d6]">{heading('text-[40px]')}</div>
      <div className="col-1 row-2 flex flex-col justify-end gap-[40px] pt-[20px]">
        <div className="grid items-end w-full">{texts(false)}</div>
        {dots}
      </div>
      {photos('col-2 row-2 h-[250px] w-[203px]')}
      <div className="col-[1/3] row-3 mt-[24px] pt-[30px] border-t border-[#e6e2d6]">
        <ArrowLink label="Upoznaj tihe heroje" />
      </div>
    </div>
  )
}
