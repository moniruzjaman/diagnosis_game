import React, { useEffect, useState } from 'react';
import { MessageSquareQuote, Star, Users } from 'lucide-react';
import { loadCommunitySummary, type CommunitySummary } from './game-reviews';

const GAME_NAMES: Record<string, { bn: string; en: string }> = {
  hub: { bn: 'গেম হাব', en: 'Game Hub' },
  diagnosis: { bn: 'ধানের ডাক্তার', en: 'Rice Doctor' },
  farmer: { bn: 'স্মার্ট কৃষক', en: 'Smart Farmer' },
  anything: { bn: 'মাঠ গোয়েন্দা', en: 'Field Scout' },
  snake3d: { bn: 'ফিল্ড স্নেক ৩ডি', en: 'Field Snake 3D' },
  triangle3d: { bn: 'রোগের ত্রিভুজ ৩ডি', en: 'Disease Triangle 3D' },
  patch3d: { bn: 'যন্ত্রাংশ মেলান ৩ডি', en: 'Broken Parts 3D' },
  quiz: { bn: 'ক্রপ কুইকফায়ার', en: 'Crop Quickfire' },
  match: { bn: 'লক্ষণ মেলান', en: 'Symptom Match' },
  hunt: { bn: 'ফিল্ড হান্ট', en: 'Field Hunt' },
  sort: { bn: 'আইপিএম সর্টার', en: 'IPM Sorter' },
};

function Rating({ value }: { value: number }) {
  return <span className="inline-flex items-center gap-1 text-amber-300" aria-label={`${value} out of 5`}>
    {Array.from({ length: 5 }, (_, index) => <Star key={index} className={`h-3.5 w-3.5 ${index < Math.round(value) ? 'fill-current' : 'text-white/20'}`} />)}
  </span>;
}

export default function CommunityReviews({ language }: { language: 'bn' | 'en' }) {
  const [data, setData] = useState<CommunitySummary | null>(null);
  const [failed, setFailed] = useState(false);
  const bn = language === 'bn';

  useEffect(() => {
    let active = true;
    loadCommunitySummary().then(result => { if (active) setData(result); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  const overall = data?.summary.overall;
  const labels = bn
    ? [['overall', 'সামগ্রিক অভিজ্ঞতা'], ['learning_value', 'শেখার উপযোগিতা'], ['usability', 'ব্যবহারের সহজতা'], ['performance', 'চলার মান']] as const
    : [['overall', 'Overall experience'], ['learning_value', 'Learning value'], ['usability', 'Ease of use'], ['performance', 'Performance']] as const;

  return (
    <section aria-labelledby="community-reviews-title" className="rounded-3xl border border-amber-300/20 bg-gradient-to-br from-green-900/90 to-emerald-950/80 p-5 shadow-lg sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-amber-200"><MessageSquareQuote className="h-5 w-5" /><span className="text-xs font-black uppercase tracking-wider">{bn ? 'কমিউনিটির মতামত' : 'Community feedback'}</span></div>
          <h2 id="community-reviews-title" className="mt-2 text-xl font-black text-white sm:text-2xl">{bn ? 'খেলোয়াড়দের অভিজ্ঞতা ও শেখার প্রতিক্রিয়া' : 'Player experience and learning feedback'}</h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-white/55">{bn ? 'প্রাথমিক ব্যবহারকারী মতামত। প্রতিটি রেটিংয়ের পাশে উত্তরসংখ্যা দেখানো হয়েছে; এটি এখনো প্রতিনিধিত্বমূলক জরিপ নয়।' : 'Early pilot feedback. Response counts are shown beside every rating; this is not yet a representative survey.'}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-right">
          <div className="flex items-center justify-end gap-1 text-amber-300"><Star className="h-4 w-4 fill-current" /><strong className="text-2xl">{overall?.average ?? '—'}</strong><span className="text-xs text-white/50">/5</span></div>
          <p className="text-[10px] text-white/50">{bn ? `${overall?.count ?? 0}টি সামগ্রিক রেটিং` : `${overall?.count ?? 0} overall ratings`}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {labels.map(([key, label]) => {
          const item = data?.summary[key];
          return <div key={key} className="rounded-2xl border border-white/10 bg-black/15 p-3">
            <p className="text-[11px] leading-4 text-white/60">{label}</p>
            <p className="mt-1 text-xl font-black text-white">{item?.average ?? '—'}<span className="ml-1 text-xs font-semibold text-white/40">/5</span></p>
            <p className="text-[10px] text-white/40">{bn ? `${item?.count ?? 0}টি উত্তর` : `${item?.count ?? 0} responses`}</p>
          </div>;
        })}
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-black text-white"><Users className="h-4 w-4 text-emerald-300" />{bn ? 'প্রকাশিত খেলোয়াড়ের মন্তব্য' : 'Published player reviews'} <span className="text-xs font-medium text-white/40">({data?.reviews.length ?? 0})</span></div>
        {data?.reviews.length ? <div className="grid gap-3 sm:grid-cols-2">
          {data.reviews.map((review, index) => <article key={`${review.gameId}-${review.createdAt}-${index}`} className="rounded-2xl border border-white/10 bg-black/15 p-4">
            <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-emerald-200">{(GAME_NAMES[review.gameId] ?? GAME_NAMES.hub)[bn ? 'bn' : 'en']}</span><Rating value={review.rating} /></div>
            <p className="mt-2 text-sm leading-6 text-white/85">“{review.comment}”</p>
            {review.wouldRecommend === true && <p className="mt-2 text-[10px] font-bold text-emerald-300">{bn ? 'অন্যদেরও সুপারিশ করেছেন' : 'Would recommend to others'}</p>}
          </article>)}
        </div> : <p className="rounded-2xl border border-dashed border-white/15 bg-black/10 p-4 text-xs leading-6 text-white/55">{failed
          ? (bn ? 'কমিউনিটির মতামত এখন লোড করা যাচ্ছে না। পরে আবার চেষ্টা করুন।' : 'Community feedback is temporarily unavailable. Please try again later.')
          : (bn ? 'অনুমোদিত মন্তব্য প্রকাশিত হলে এখানে দেখা যাবে। গেম শেষে আপনার মতামত জমা দিন—প্রকাশের আগে তা পর্যালোচনা করা হবে।' : 'Approved comments will appear here. Share feedback after playing; every public comment is reviewed first.')}</p>}
      </div>
      <p className="mt-4 text-[10px] leading-5 text-white/35">{bn ? 'লিখিত মন্তব্য কেবল প্রকাশের সম্মতি দিলে এবং মডারেটর অনুমোদন করলে নামবিহীনভাবে দেখানো হবে।' : 'Written comments are shown anonymously only with your consent and after moderator approval.'}</p>
    </section>
  );
}
