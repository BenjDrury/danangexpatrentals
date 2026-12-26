import { T } from "@/components/T";

/** For visitors who land on a listing first: who we are and what follows after asking. */
export function AskingSteps({ partner }: { partner: boolean }) {
  const steps = [
    <T key="ask" en="You send your question and move-in date." vi="Bạn gửi câu hỏi và ngày dự kiến dọn vào." />,
    partner ? (
      <T key="agent" en="The agent is a partner here and contacts you directly." vi="Môi giới là đối tác của chúng tôi và liên hệ trực tiếp với bạn." />
    ) : (
      <T key="we" en="We contact the agent and ask if the home is still free." vi="Chúng tôi liên hệ môi giới và hỏi xem căn nhà còn trống không." />
    ),
    <T key="view" en="You view the home before you pay a deposit." vi="Bạn đi xem nhà trước khi đặt cọc." />,
  ];
  return (
    <div className="mt-6 rounded-quieter bg-foam p-5">
      <h2 className="text-sm font-semibold text-charcoal">
        <T en="What happens when you ask" vi="Sau khi bạn gửi yêu cầu" />
      </h2>
      <ol className="mt-3 space-y-2 text-sm text-charcoal/80">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="font-semibold text-ocean">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-muted">
        <T
          en="Da Nang Expat Rentals puts homes from local agents and owners in one list and connects you with them."
          vi="Da Nang Expat Rentals gom nhà của môi giới và chủ nhà địa phương vào một danh sách và kết nối bạn với họ."
        />
      </p>
    </div>
  );
}
