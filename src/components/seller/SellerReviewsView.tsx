"use client";

import { useState } from "react";
import { useSeller } from "@/context/SellerContext";

export function SellerReviewsView() {
  const { reviews, replyToReview } = useSeller();
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});
  const [savedReviewId, setSavedReviewId] = useState<string | null>(null);

  const handleSubmitReply = (reviewId: string) => {
    const text = (draftReplies[reviewId] ?? "").trim();
    if (!text) return;
    replyToReview(reviewId, text);
    setDraftReplies((prev) => ({ ...prev, [reviewId]: "" }));
    setSavedReviewId(reviewId);
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#666666]">
        <strong className="text-[#000000]">
          Demo Placeholder Review Moderation Interface:
        </strong>{" "}
        These entries are clearly labelled sample placeholders (no fabricated
        buyer testimonials or star ratings) so seller response workflows can be
        verified before backend review feeds are connected.
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#000000]">
                  {review.productName}
                </h2>
                <p className="mt-1 text-[11px] text-[#666666]">
                  {review.placeholderCustomerLabel} · {review.reviewDate}
                </p>
              </div>
              <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#000000]">
                {review.status}
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#000000]">
              {review.reviewText}
            </p>

            {review.sellerReply ? (
              <div className="mt-4 border-l-2 border-[#000000] bg-[#FAFAFA] p-3.5 text-xs">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  Seller Response ({review.repliedAt})
                </p>
                <p className="mt-1 text-[#000000]">{review.sellerReply}</p>
              </div>
            ) : null}

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                aria-label={`Seller response for ${review.productName}`}
                value={draftReplies[review.id] ?? ""}
                onChange={(e) =>
                  setDraftReplies((prev) => ({
                    ...prev,
                    [review.id]: e.target.value,
                  }))
                }
                placeholder="Write a seller response (demo preview)..."
                className="flex-1 border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
              />
              <button
                type="button"
                onClick={() => handleSubmitReply(review.id)}
                className="cursor-pointer border border-[#000000] bg-[#000000] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                {review.sellerReply ? "Update Reply" : "Post Demo Reply"}
              </button>
            </div>

            {savedReviewId === review.id ? (
              <p role="status" className="mt-2 text-[11px] text-[#000000]">
                Demo seller reply saved locally.
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
