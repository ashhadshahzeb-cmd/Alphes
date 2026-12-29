export function FlowKey({ onInk = true }: { onInk?: boolean }) {
  return (
    <ul className={`flex gap-3 text-note whitespace-nowrap sm:gap-5 ${onInk ? "text-steel" : "text-ink"}`}>
      <li className="flex items-center gap-1.5 sm:gap-2"><span aria-hidden="true" className="h-1.5 w-3 rounded-full bg-supply sm:w-6" />Cold supply</li>
      <li className="flex items-center gap-1.5 sm:gap-2"><span aria-hidden="true" className="h-1.5 w-3 rounded-full bg-return sm:w-6" />Hot return</li>
    </ul>
  );
}
