import React, { useState } from 'react';
import { IOS27Send, IOS27Star } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import {
  FEEDBACK_TOPIC_LABELS,
  FIELD_LIMITS,
  type FeedbackTopic,
} from '../../types/finance';

export function FeedbackPanel() {
  const { feedbackList, submitFeedback } = useFinance();
  const [rating, setRating] = useState(5);
  const [topic, setTopic] = useState<FeedbackTopic>('fitur');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await submitFeedback(rating, topic, message);
      setMessage('');
      setRating(5);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <span className="block text-xs font-medium text-[#A1A1A6] mb-2">
            Seberapa nyaman Anda menggunakan Anamsel?
          </span>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Nilai ${star} bintang`}
                className="w-10 h-10 rounded-xl bg-[#242426] hover:bg-[#2C2C2E] flex items-center justify-center transition-colors cursor-pointer"
              >
                <IOS27Star
                  className={`w-5 h-5 ${
                    star <= rating ? 'text-[#FFCC00]' : 'text-[#8E8E93]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#A1A1A6] mb-2">Topik</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(FEEDBACK_TOPIC_LABELS) as FeedbackTopic[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  topic === t
                    ? 'accent-soft-bg accent-text border accent-border'
                    : 'bg-[#242426] text-[#A1A1A6] border border-transparent hover:text-[#F5F5F7]'
                }`}
              >
                {FEEDBACK_TOPIC_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="fb-msg" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
            Pesan atau Saran
          </label>
          <textarea
            id="fb-msg"
            rows={4}
            required
            maxLength={FIELD_LIMITS.feedbackMessage}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ceritakan pengalaman atau fitur yang Anda inginkan..."
            className="apple-input w-full rounded-2xl px-4 py-3 text-sm resize-none"
          />
          <p className="text-[11px] text-[#8E8E93] mt-1 text-right tabular-nums">
            {message.length}/{FIELD_LIMITS.feedbackMessage}
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-11 rounded-xl accent-bg text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <IOS27Send className="w-4 h-4" />
          <span>{submitting ? 'Mengirim...' : 'Kirim Feedback'}</span>
        </button>
      </form>

      {feedbackList.length > 0 && (
        <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
          <p className="text-xs font-semibold text-[#A1A1A6]">Masukan Terkirim</p>
          <div className="space-y-2">
            {feedbackList.slice(0, 5).map((fb) => (
              <div
                key={fb.id}
                className="rounded-xl bg-[#242426] border border-white/[0.06] p-3"
              >
                <div className="flex items-center justify-between text-[11px] text-[#8E8E93] mb-1">
                  <span>{FEEDBACK_TOPIC_LABELS[fb.topic]}</span>
                  <span>{'★'.repeat(fb.rating)}</span>
                </div>
                <p className="text-xs text-[#F5F5F7] leading-relaxed">{fb.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
