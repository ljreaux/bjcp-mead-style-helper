import { lazy, Suspense, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { useBjcpChat } from "@/hooks/useBjcpChat";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Skeleton } from "./ui/skeleton";

const AnonymousBjcpChat = lazy(() => import("./AnonymousBjcpChat"));

export default function FloatingBjcpChat() {
  const chat = useBjcpChat();
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [visited, setVisited] = useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) setVisited(true);
      }}
    >
      <PopoverTrigger asChild>
        <Button className="fixed right-4 bottom-4 z-40 rounded-full shadow-lg sm:right-6 sm:bottom-6">
          <MessageCircle aria-hidden="true" className="size-4" />
          {open ? "Close chat" : "Ask about your mead"}
        </Button>
      </PopoverTrigger>

      {visited && (
        <PopoverContent
          side="top"
          align="end"
          sideOffset={12}
          collisionPadding={12}
          aria-label="Mead category chat"
          className="h-[min(40rem,calc(100dvh-7rem))] w-[min(28rem,calc(100vw-2rem))] overflow-hidden rounded-xl p-0 shadow-xl"
          onInteractOutside={(event) => event.preventDefault()}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close chat"
            className="absolute top-2 right-2 z-10 size-8"
            onClick={() => setOpen(false)}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>

          <Suspense fallback={<Skeleton className="m-4 h-64" />}>
            <AnonymousBjcpChat
              active={open}
              chat={chat}
              draft={draft}
              setDraft={setDraft}
            />
          </Suspense>
        </PopoverContent>
      )}
    </Popover>
  );
}
