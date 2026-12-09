import { useCallback, useEffect, useRef, useState } from 'react'
import PulseHeart from './PulseHeart'
import { EVENTS, MONTHS, searchEvents } from '../data/vojvodina'

/**
 * "Pronađi mesto i vreme za davanje krvi" (Figma 760:3085).
 * Left: title, intro and the looping map animation (Novi Sad heart + pulsing
 * action dots). Right: the Zavod card, the field-action card with a working
 * town search and a scrolling list, and the "active locations" card.
 *
 * The list shows 4 rows; when there are more it scrolls and a white gradient
 * at the bottom shows there is more. The gradient fades out at the end.
 */

const vw = { fontVariationSettings: '"wdth" 100' } as const

function PinIcon() {
  return (
    <svg data-rv width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden className="shrink-0">
      <path d="M18 9.18C18 15.55 10 21 10 21S2 15.55 2 9.18a8 8 0 1 1 16 0Z" stroke="#d32027" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="10" cy="9" r="2.6" stroke="#d32027" strokeWidth="2" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg data-rv width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden className="shrink-0">
      <circle cx="11" cy="11" r="9.5" stroke="#d32027" strokeWidth="2" />
      <path d="M11 6v5.5h4" stroke="#d32027" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className="shrink-0">
      <circle cx="9" cy="9" r="7" stroke="#111" strokeWidth="1.8" />
      <path d="m14.2 14.2 4.3 4.3" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/** red dot with a pulsing halo (field actions) */
function PulseDot() {
  return (
    <span data-rv aria-hidden className="relative block size-[31px] shrink-0">
      <span className="fl-dot-halo absolute inset-0 rounded-full bg-[#d32027]/20" />
      <span className="absolute inset-[5px] rounded-full bg-[#d32027]" />
    </span>
  )
}

function Heart({ mobile }: { mobile: boolean }) {
  return (
    <div data-rv className={`relative shrink-0 ${mobile ? 'h-[25px] w-[29px]' : 'h-[23px] w-[27px]'}`}>
      <div className="absolute inset-[-35.71%_-30.61%]">
        <PulseHeart variant="small" />
      </div>
    </div>
  )
}

function ZavodCard({ mobile }: { mobile: boolean }) {
  const t = mobile ? 'text-[16px]' : 'text-[18px]'
  return (
    <div className={`bg-white flex flex-col rounded-[20px] w-full ${mobile ? 'px-[32px] pt-[32px] pb-[28px]' : 'px-[32px] pt-[32px] pb-[30px]'}`}>
      <div className={`flex items-center justify-between ${mobile ? 'gap-[10px]' : 'gap-[16px]'}`}>
        <p className={`font-['Archivo_Variable'] font-normal leading-[1.2] text-[#3b1616] tracking-[-0.72px] whitespace-nowrap ${mobile ? 'text-[22px]' : 'text-[32px]'}`} style={vw}>
          U Zavodu u Novom Sadu
        </p>
        <Heart mobile={mobile} />
      </div>
      <div className={`flex items-center gap-[14px] border-b border-[#e6e6e6] font-['DM_Sans_Variable'] ${mobile ? 'mt-[14px] py-[10px]' : 'mt-[18px] py-[11px]'}`}>
        <PinIcon />
        <p className={`font-semibold leading-[1.4] text-[#333] ${t}`}>Hajduk Veljkova 9a</p>
      </div>
      <div className={`flex items-center gap-[14px] border-b border-[#e6e6e6] font-['DM_Sans_Variable'] ${mobile ? 'py-[10px]' : 'py-[11px]'}`}>
        <ClockIcon />
        <p className={`font-normal leading-[1.4] text-[#8a8a8a] ${t}`}>Radno vreme za davaoce:</p>
      </div>
      <div className={`flex font-['DM_Sans_Variable'] leading-[1.5] text-[#8a8a8a] ${t} ${mobile ? 'flex-col pt-[16px]' : 'pt-[18px]'}`}>
        <div className={mobile ? '' : 'flex-1 pr-[32px]'}>
          <p><span className="font-semibold text-[#333]">Radnim danima</span> od</p>
          <p>07:00 do 19:00 časova</p>
        </div>
        {mobile ? <div className="h-px bg-[#e6e6e6] my-[16px]" /> : <div className="w-px self-stretch bg-[#e6e6e6]" />}
        <div className={mobile ? '' : 'flex-1 pl-[32px]'}>
          <p><span className="font-semibold text-[#333]">Prva subota u mesecu</span> od</p>
          <p>08:00 do 12:00 časova</p>
        </div>
      </div>
    </div>
  )
}

function FieldCard({ mobile, query, setQuery }: { mobile: boolean; query: string; setQuery: (q: string) => void }) {
  const results = searchEvents(query)
  const listRef = useRef<HTMLDivElement>(null)
  const [moreBelow, setMoreBelow] = useState(false)
  const rowH = mobile ? 72 : 70

  const check = useCallback(() => {
    const el = listRef.current
    if (!el) return
    setMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 2)
  }, [])

  // new results start at the top
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0
    check()
  }, [query, check])

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [check])

  return (
    <div className={`bg-white flex flex-col rounded-[20px] w-full ${mobile ? 'pt-[32px] pb-[24px]' : 'pt-[32px] pb-[20px]'}`}>
      <div className={`flex items-center justify-between gap-[16px] px-[32px]`}>
        <div className="flex items-baseline gap-[14px] text-[#3b1616]">
          <p className={`font-['Archivo_Variable'] font-normal leading-[1.2] tracking-[-0.72px] ${mobile ? 'text-[22px]' : 'text-[32px]'}`} style={vw}>
            Na terenskoj akciji
          </p>
          <span data-rv className={`font-['Archivo_Variable'] font-light leading-[1.2] ${mobile ? 'text-[18px]' : 'text-[28px]'}`} style={vw}>
            ({results.length})
          </span>
        </div>
        <PulseDot />
      </div>

      <label data-rv className={`flex items-center gap-[16px] bg-[#fafafa] border border-[#ececec] rounded-[14px] h-[48px] px-[16px] focus-within:border-[#d32027]/40 transition-colors ${mobile ? 'mx-[32px] mt-[16px]' : 'mx-[32px] mt-[32px]'}`}>
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pretraži lokacije"
          aria-label="Pretraži lokacije po mestu"
          className="fl-search flex-1 min-w-0 bg-transparent outline-none font-['DM_Sans_Variable'] text-[16px] text-[#333] placeholder:text-[#8a8a8a]"
        />
      </label>

      <div className={`relative ${mobile ? 'mt-[6px] ml-[32px] mr-[12px]' : 'mt-[10px] ml-[32px] mr-[8px]'}`} data-no-split>
        <div
          ref={listRef}
          data-rv="rows"
          onScroll={check}
          className={`fl-list overflow-y-auto overscroll-contain ${mobile ? 'pr-[20px]' : 'pr-[24px]'}`}
          style={{ height: rowH * 4 }}
        >
          {results.length === 0 && (
            <div className="rv-row flex items-center font-['DM_Sans_Variable'] text-[16px] text-[#8a8a8a]" style={{ height: rowH }}>
              Nema akcija za „{query.trim()}“.
            </div>
          )}
          {results.map((e, i) => (
            <div key={e.city} className="rv-row flex items-center border-b border-[#ececec] last:border-b-0 font-['DM_Sans_Variable']" style={{ height: rowH, ['--i' as string]: Math.min(i, 5) }}>
              <div className="flex flex-col items-center w-[32px] shrink-0 text-[#111]">
                <span className={`leading-none font-normal ${mobile ? 'text-[22px]' : 'text-[25px]'}`}>{e.date.getDate()}</span>
                <span className="leading-none text-[12px] mt-[5px] tracking-[0.3px]">{MONTHS[e.date.getMonth()]}</span>
              </div>
              {mobile ? <div className="w-[12px] shrink-0" /> : <div className="w-px h-[36px] bg-[#ececec] mx-[16px] shrink-0" />}
              {mobile ? (
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-semibold text-[16px] leading-[1.3] text-[#111]">{e.city}</span>
                  <span className="text-[14px] leading-[1.35] text-[#8a8a8a]">{e.place}</span>
                </div>
              ) : (
                <div className="flex items-baseline gap-[16px] min-w-0 flex-1">
                  <span className="font-semibold text-[17px] text-[#111] whitespace-nowrap">{e.city}</span>
                  <span className="text-[16px] text-[#8a8a8a] truncate">{e.place}</span>
                </div>
              )}
              <span className={`shrink-0 text-[#8a8a8a] whitespace-nowrap ml-[12px] ${mobile ? 'text-[14px]' : 'text-[16px]'}`}>{e.time}</span>
            </div>
          ))}
        </div>
        {/* there is more below: white fade over the last rows; gone at the end of the list */}
        <div
          aria-hidden
          className={`pointer-events-none absolute left-0 bottom-0 transition-opacity duration-300 ${mobile ? 'right-[20px]' : 'right-[24px]'} ${moreBelow ? 'opacity-100' : 'opacity-0'}`}
          style={{ height: rowH * 2, background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 55%, #fff 100%)' }}
        />
      </div>
    </div>
  )
}

function ActiveCard({ mobile, onLoadAll }: { mobile: boolean; onLoadAll: () => void }) {
  return (
    <div className={`bg-white flex rounded-[20px] w-full font-['DM_Sans_Variable'] ${mobile ? 'flex-col items-stretch gap-[16px] px-[16px] py-[20px]' : 'items-end justify-between gap-[24px] px-[32px] py-[32px]'}`}>
      <div className={`flex flex-col gap-[8px] ${mobile ? '' : 'max-w-[300px]'}`}>
        <p className="font-semibold text-[18px] leading-[1.3] text-[#111]">{EVENTS.length} Aktivnih lokacija</p>
        <p className={`leading-[1.45] text-[15px] ${mobile ? 'text-[#5d6266]' : 'text-[#8a8a8a]'}`}>
          Na terenskim akcijama širom Vojvodine Zavod omogućava da krv daš bliže mestu gde živiš ili radiš. Pogledaj raspored akcija i sačuvaj termin koji ti odgovara u kalendaru.
        </p>
      </div>
      <button
        type="button"
        data-rv
        onClick={onLoadAll}
        className="bg-[#d32027] hover:bg-[#bb1b21] transition-colors rounded-full h-[48px] px-[32px] text-white font-semibold text-[18px] whitespace-nowrap shrink-0 cursor-pointer"
      >
        Učitaj sve lokacije
      </button>
    </div>
  )
}

function MapVideo({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <video
      data-rv
      className={`fl-map pointer-events-none max-w-none ${className}`}
      style={style}
      src="./assets/map.mp4"
      poster="./assets/map-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden
    />
  )
}

export default function FieldLocations({ mobile = false }: { mobile?: boolean }) {
  const [query, setQuery] = useState('')
  const loadAll = () => setQuery('')

  if (mobile) {
    return (
      <div className="bg-[#e9f4fe] flex flex-col items-center overflow-clip px-[20px] pt-[40px] pb-[56px] relative shrink-0 w-full" data-node-id="760:3085-m">
        <div className="[word-break:break-word] flex flex-col gap-[16px] w-full relative z-[1]">
          <p className="font-['Archivo_Variable'] font-light leading-[1.05] text-[#483434] text-[36px] tracking-[-0.72px]" style={vw}>
            Pronađi mesto i<br />vreme za davanje krvi
          </p>
          <p className="font-['DM_Sans_Variable'] font-normal leading-[1.3] text-[#5d6266] text-[16px]">
            Krv možeš da daš u Zavodu u Novom Sadu ili na nekoj od terenskih akcija širom Vojvodine. Pronađi lokaciju i vreme koji ti odgovaraju.
          </p>
        </div>
        <div className="relative w-[calc(100%+40px)] -mx-[20px] h-[300px] mt-[4px] mb-[-4px]">
          <MapVideo className="absolute left-[calc(50%+6px)] top-1/2 w-[120%] h-auto -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="flex flex-col gap-[16px] w-full relative">
          <ZavodCard mobile />
          <FieldCard mobile query={query} setQuery={setQuery} />
          <ActiveCard mobile onLoadAll={loadAll} />
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#e9f4fe] flex justify-center overflow-clip pt-[200px] pb-[180px] relative shrink-0 w-full" data-node-id="760:3085">
      <div className="relative flex items-start justify-between w-[1506px] left-[43px]">
        <div className="relative w-[640px] self-stretch">
          <MapVideo className="absolute left-[-140px] top-[117px] w-[1129px] h-[885px]" />
          <div className="[word-break:break-word] relative flex flex-col gap-[40px] pt-[4px]">
            <p className="font-['Archivo_Variable'] font-light leading-[1.05] text-[#483434] text-[56px] tracking-[-0.72px]" style={vw}>
              Pronađi mesto i<br />vreme za davanje krvi
            </p>
            <p className="font-['DM_Sans_Variable'] font-normal leading-[1.25] text-[#5d6266] text-[20px]">
              Krv možeš da daš u Zavodu u Novom Sadu ili na nekoj od terenskih akcija širom Vojvodine. Pronađi lokaciju i vreme koji ti odgovaraju.
            </p>
          </div>
        </div>
        <div className="relative flex flex-col gap-[24px] w-[650px] shrink-0">
          <ZavodCard mobile={false} />
          <FieldCard mobile={false} query={query} setQuery={setQuery} />
          <ActiveCard mobile={false} onLoadAll={loadAll} />
        </div>
      </div>
    </div>
  )
}
