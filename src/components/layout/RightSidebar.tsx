import { ChevronDown, Star } from "lucide-react";
import { useState } from "react";

const RightSidebar = () => {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [feedback, setFeedback] = useState("");

  return (
    <aside className="w-[265px] min-h-full bg-[#efeff2] border-l border-[#cfcfd5] flex-shrink-0 hidden xl:block">
      <div className="h-full flex flex-col">
        <div className="h-12 px-3 bg-[#69236e] text-white flex items-center justify-between">
          <h3 className="text-[15px] leading-none font-semibold tracking-wide">Feedback</h3>
          <ChevronDown size={18} />
        </div>

        <div className="px-3 py-4">
          <div className="flex gap-2 mb-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(star)}
              className="transition-colors text-[#a7a7b0]"
            >
              <Star
                size={21}
                className={
                  star <= (hovered || rating)
                    ? "fill-[#f0b429] text-[#f0b429]"
                    : "text-[#9797a1]"
                }
              />
            </button>
          ))}
          </div>

          <textarea
            className="w-full border border-[#b8b8bf] bg-white p-3 text-[14px] leading-tight text-[#66626c] min-h-[176px] resize-none outline-none"
            placeholder="Type your feedback\nhere"
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            maxLength={500}
          />
          <p className="text-[15px] leading-none text-[#6f6975] mt-2 mb-3">{feedback.length}/500</p>

          <button className="w-full h-[40px] bg-[#69236e] text-white text-[16px] leading-none rounded-sm font-medium hover:bg-[#5a1d5d] transition-colors">
            Submit
          </button>

          <div className="mt-8 bg-white border border-[#d1d1d6] p-3">
            <p className="text-[14px] leading-tight font-bold text-[#5d2362] mb-2">PAY YOUR MOTOR</p>
            <p className="text-[14px] leading-tight font-bold text-[#5d2362]">VEHICLE TAX EASILY</p>
            <p className="text-[14px] leading-tight font-bold text-[#5d2362]">WITH MEEZAN APP!</p>
            <p className="text-[13px] leading-tight mt-2 text-[#222] font-semibold">How to Pay:</p>
            <ul className="list-disc pl-5 mt-2 text-[11px] leading-[1.3] text-[#5d5d66] space-y-1">
              <li>Visit relevant excise website and generate PSID.</li>
              <li>Open Meezan Mobile App and select bill payment.</li>
              <li>Add your PSID and proceed to payment.</li>
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;
