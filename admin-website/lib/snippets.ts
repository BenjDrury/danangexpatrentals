/** Reusable texts to paste into chats, shown with copy buttons on /snippets. Edit them here. */
export type Snippet = { id: string; title: string; note?: string; en: string; vi: string };

export const SNIPPETS: Snippet[] = [
  {
    id: "about-benji",
    title: "About me (Benji)",
    note: "A friendly intro for realtors, partners or clients who ask who is behind the site.",
    en: `Hi! I'm Benji, from Germany 😊 I lived in Da Nang for 2 years. Right now I'm back in Germany working as a Senior Software Engineer at one of Europe's fastest-growing startups, but I'm planning to move back to Da Nang soon.

I'm building Da Nang Expat Rentals because I love Da Nang a lot and never found a good way to search for apartments myself. For now it's a passion project: I don't make any money from it.`,
    vi: `Chào anh/chị! Em là Benji, đến từ Đức 😊 Em đã sống ở Đà Nẵng 2 năm. Hiện tại em đang ở Đức, làm kỹ sư phần mềm cấp cao (Senior Software Engineer) cho một trong những startup phát triển nhanh nhất châu Âu, nhưng em dự định sẽ sớm quay lại Đà Nẵng.

Em làm trang Da Nang Expat Rentals vì em rất yêu Đà Nẵng và chưa bao giờ tìm được cách nào tốt để tự tìm căn hộ cho mình. Hiện tại em làm vì đam mê thôi, em không kiếm tiền từ trang này ạ.`,
  },
];
