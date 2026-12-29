import { useEffect, useState } from 'react';

type Season = {
  id: string;
  labelBn: string;
  labelEn: string;
  sky: string;
  sun: string;
  far: string;
  middle: string;
  near: string;
  water: string;
  field: string;
  crop: string;
};

const SEASONS: Season[] = [
  {
    id: 'rabi',
    labelBn: 'রবি মৌসুম · শীতের সকাল',
    labelEn: 'Rabi season · winter morning',
    sky: '#b9d9e5', sun: '#fff0b2', far: '#7c9f86',
    middle: '#9bb66f', near: '#d3b77b', water: '#7db6bd',
    field: '#789b54', crop: '#b5bd72',
  },
  {
    id: 'kharif-one',
    labelBn: 'খরিফ-১ · বর্ষার সবুজ',
    labelEn: 'Kharif-1 · monsoon green',
    sky: '#9fc9d1', sun: '#f5e7ae', far: '#527f72',
    middle: '#6c9c62', near: '#4e805b', water: '#5b9da5',
    field: '#47784e', crop: '#9fbd69',
  },
  {
    id: 'kharif-two',
    labelBn: 'খরিফ-২ · পাকা ধানের মাঠ',
    labelEn: 'Kharif-2 · ripening paddy',
    sky: '#e7c9a1', sun: '#ffe6a2', far: '#7d8e60',
    middle: '#b4a45f', near: '#c59a51', water: '#70999a',
    field: '#9a984e', crop: '#e0c46b',
  },
];

function seasonForMonth(month: number) {
  if (month >= 2 && month <= 5) return 1;
  if (month >= 6 && month <= 9) return 2;
  return 0;
}

export default function FieldScenery({ language }: { language: 'bn' | 'en' }) {
  const [index, setIndex] = useState(() => seasonForMonth(new Date().getMonth()));
  const season = SEASONS[index];

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % SEASONS.length), 14000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="field-scenery relative isolate mb-5 overflow-hidden rounded-[1.6rem] border border-white/15 shadow-[0_22px_60px_rgba(7,28,29,.3)]" aria-label={language === 'bn' ? 'বাংলাদেশের ঋতুভিত্তিক কৃষি-প্রকৃতি' : 'Seasonal Bangladesh farm landscapes'}>
      <div className="field-scenery-art" key={season.id} style={{ background: `linear-gradient(180deg, ${season.sky} 0%, ${season.sky} 55%, ${season.far} 100%)` }}>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="field-water" x1="0" y1="0" x2="0" y2="1"><stop stopColor={season.water} stopOpacity=".45"/><stop offset="1" stopColor={season.water} stopOpacity=".95"/></linearGradient>
            <linearGradient id="field-front" x1="0" y1="0" x2="0" y2="1"><stop stopColor={season.middle}/><stop offset="1" stopColor={season.near}/></linearGradient>
          </defs>
          <circle cx="930" cy="112" r="55" fill={season.sun} opacity=".9"/>
          <g className="field-cloud field-cloud-one" fill="#fff" opacity=".72"><ellipse cx="250" cy="105" rx="76" ry="22"/><ellipse cx="292" cy="91" rx="48" ry="27"/><ellipse cx="334" cy="108" rx="61" ry="19"/></g>
          <g className="field-cloud field-cloud-two" fill="#fff" opacity=".52"><ellipse cx="700" cy="155" rx="66" ry="18"/><ellipse cx="738" cy="143" rx="42" ry="23"/><ellipse cx="778" cy="156" rx="55" ry="16"/></g>
          <path d="M0 265 Q160 190 330 252 T680 238 T1200 235 V500 H0Z" fill={season.far}/>
          <path d="M0 305 Q190 240 390 292 T790 278 T1200 285 V500 H0Z" fill={season.middle}/>
          <path d="M0 348 Q200 310 420 352 T850 334 T1200 350 V500 H0Z" fill="url(#field-front)"/>
          <path d="M0 360 Q210 340 410 365 T820 356 T1200 365 V415 Q900 400 650 420 T0 420Z" fill="url(#field-water)" opacity=".9"/>
          <path d="M0 420 Q260 395 520 425 T1000 418 T1200 420 V500 H0Z" fill={season.field}/>
          <g fill="none" stroke={season.crop} strokeWidth="5" strokeLinecap="round" opacity=".9">
            {Array.from({ length: 34 }, (_, i) => {
              const x = 18 + i * 36;
              const y = 445 + (i % 4) * 9;
              return <path key={i} d={`M${x} ${y + 48} q-12 -28 -2 -52 m2 52 q12 -27 15 -45 m-15 27 q-13 -15 -20 -17`} />;
            })}
          </g>
          <g fill="#284e3e" opacity=".8">
            <path d="M60 275 v-55 h9 v55z M38 235 q26 -52 53 0 q-27 22 -53 0z"/>
            <path d="M1080 278 v-70 h11 v70z M1044 226 q40 -66 82 0 q-42 28 -82 0z"/>
            <path d="M1125 285 v-48 h8 v48z M1104 251 q25 -44 50 0 q-25 18 -50 0z"/>
          </g>
          <path d="M0 468 Q220 450 420 470 T820 465 T1200 470" stroke="#e6d5a5" strokeWidth="3" fill="none" opacity=".55"/>
        </svg>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/30 to-transparent" />
      <div className="relative flex min-h-[220px] items-end px-5 py-5 sm:min-h-[270px] sm:px-8 sm:py-7">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-slate-950/35 px-3 py-1 text-[10px] font-black tracking-[.14em] text-white/90 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_12px_#fde68a]" />
            {language === 'bn' ? season.labelBn : season.labelEn}
          </span>
          <h1 className="mt-3 text-2xl font-black leading-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,.55)] sm:text-4xl">
            {language === 'bn' ? 'মাঠই আমাদের শেখার শ্রেণিকক্ষ' : 'The field is our classroom'}
          </h1>
          <p className="mt-2 max-w-lg text-xs leading-5 text-white/90 drop-shadow sm:text-sm sm:leading-6">
            {language === 'bn' ? 'ঋতু বদলায়, ফসল বদলায়—পর্যবেক্ষণ, রোগ নির্ণয় ও সঠিক সিদ্ধান্তের অভিযান শুরু হোক।' : 'Seasons change and crops change. Begin your journey of observation, diagnosis and better decisions.'}
          </p>
        </div>
        <div className="absolute bottom-4 right-4 flex gap-1.5" aria-label={language === 'bn' ? 'দৃশ্য পরিবর্তন' : 'Scene selection'}>
          {SEASONS.map((item, i) => <button key={item.id} type="button" onClick={() => setIndex(i)} aria-label={language === 'bn' ? item.labelBn : item.labelEn} aria-pressed={index === i} className={`h-2.5 rounded-full border border-white/70 transition-all ${index === i ? 'w-7 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/80'}`} />)}
        </div>
      </div>
    </section>
  );
}
