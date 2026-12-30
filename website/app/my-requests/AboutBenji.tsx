"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { usePick } from "@/components/useLang";

const KEY = "aboutBenjiClosed";
// Runs before the first paint, so a closed section does not open for a moment on load.
const CLOSE_EARLY = `try{if(localStorage.getItem("${KEY}")==="1")document.getElementById("about-benji").open=false}catch(e){}`;

/** Who runs the site. Starts open; this browser remembers if the renter closed it. Same text as "About Benji" in Partner Studio. */
export function AboutBenji() {
  const t = usePick();
  const ref = useRef<HTMLDetailsElement>(null);

  // The script above does not run when the renter comes from another page of the site.
  useLayoutEffect(() => {
    try {
      if (ref.current && localStorage.getItem(KEY) === "1") ref.current.open = false;
    } catch {
      // Storage is blocked: it stays open.
    }
  }, []);

  function remember(open: boolean) {
    try {
      if (open) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, "1");
    } catch {
      // Storage is blocked: nothing to remember.
    }
  }

  return (
    <>
      <details
        ref={ref}
        id="about-benji"
        open
        suppressHydrationWarning
        onToggle={(e) => remember(e.currentTarget.open)}
        className="group mb-8 rounded-soft border border-line bg-white"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-soft p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40 sm:px-8 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-display text-xl font-semibold text-charcoal sm:text-2xl">{t("Hi, I'm Benji", "Chào bạn, mình là Benji")}</span>
            <span className="mt-1 block text-sm font-medium text-ocean">{t("I run Da Nang Expat Rentals", "Mình điều hành Da Nang Expat Rentals")}</span>
          </span>
          <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-muted transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="flex flex-col gap-5 px-5 pb-5 sm:flex-row sm:items-start sm:gap-8 sm:px-8 sm:pb-8">
          <Image src="/benji.jpg" alt="Benji" width={208} height={208} className="h-40 w-40 shrink-0 rounded-2xl object-cover sm:h-52 sm:w-52" />
          <div className="min-w-0 space-y-3 leading-relaxed text-charcoal/90">
            <p>
              {t(
                "I'm from Germany and lived in Da Nang for 2 years. I work as a Senior Software Engineer in Germany right now, and I plan to move back to Da Nang soon.",
                "Mình đến từ Đức và đã sống ở Đà Nẵng 2 năm. Hiện tại mình đang làm kỹ sư phần mềm cấp cao ở Đức và dự định sẽ sớm quay lại Đà Nẵng.",
              )}
            </p>
            <p>
              {t(
                "I built this site because I love Da Nang and never found a good way to search for an apartment myself. It's a passion project.",
                "Mình làm trang này vì rất yêu Đà Nẵng và chưa bao giờ tìm được cách nào tốt để tự tìm căn hộ. Mình làm vì đam mê.",
              )}
            </p>
            <p>
              {t(
                "I build the website, answer renters who are moving to Da Nang, and introduce them to local realtors.",
                "Mình xây dựng trang web, trả lời khách sắp chuyển đến Đà Nẵng, và giới thiệu họ với môi giới địa phương.",
              )}
            </p>
          </div>
        </div>
      </details>
      <script dangerouslySetInnerHTML={{ __html: CLOSE_EARLY }} />
    </>
  );
}
