import * as Dialog from "@radix-ui/react-dialog";
import { Keyboard, X } from "lucide-react";
import { useUiStore } from "@/store/ui";

const SHORTCUT_GROUPS = [
  {
    title: "Navigation",
    items: [
      { keys: ["1", "2", "3", "4"], desc: "Switch horizontally: Sales, Traffic, Customer, or Compare" },
      { keys: ["d"], desc: "Open Dashboard (first vertical page)" },
      { keys: ["g"], desc: "Open Gallery (or Notebook Health for Customer)" },
      { keys: ["c"], desc: "Open Compare page (or Compare mode in Gallery)" },
      { keys: [","], desc: "Open Settings (Profile, Palettes, Theme)" },
      { keys: ["/", "Ctrl+K"], desc: "Open global search & command palette" },
      { keys: ["t"], desc: "Toggle Dark / Light theme" },
      { keys: ["?"], desc: "Open or close this shortcuts guide" },
    ],
  },
  {
    title: "Interactive Chart Viewer (Lightbox)",
    items: [
      { keys: ["←", "→"], desc: "Previous / next chart" },
      { keys: ["+", "-", "0"], desc: "Zoom in, zoom out, reset zoom" },
      { keys: ["f"], desc: "Favourite / unfavourite current chart" },
      { keys: ["d"], desc: "Download original PNG" },
      { keys: ["Esc"], desc: "Close lightbox, drawer, or modal" },
    ],
  },
];

export function ShortcutsDialog() {
  const open = useUiStore((s) => s.shortcutsOpen);
  const setOpen = useUiStore((s) => s.setShortcutsOpen);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[95] bg-black/55 backdrop-blur-sm" />
        <Dialog.Content className="cb-float fixed left-1/2 top-1/2 z-[100] w-[min(560px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 rounded-[26px] p-6 text-[var(--cb-text)] focus:outline-none">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Keyboard size={18} aria-hidden="true" />
              </span>
              <div>
                <Dialog.Title className="font-display text-lg font-bold">
                  Keyboard shortcuts
                </Dialog.Title>
                <Dialog.Description className="cb-faint text-xs">
                  Navigate projects, search, and inspect charts without leaving the keyboard.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close shortcuts dialog"
                className="cb-muted grid h-9 w-9 place-items-center rounded-full hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-5 grid gap-5">
            {SHORTCUT_GROUPS.map((group) => (
              <div key={group.title}>
                <h3 className="cb-faint mb-2.5 text-[11px] font-bold uppercase tracking-[0.08em]">
                  {group.title}
                </h3>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {group.items.map((item) => (
                    <li
                      key={item.desc}
                      className="flex items-center justify-between gap-4 rounded-xl bg-[var(--cb-well)] px-3.5 py-2 text-sm"
                    >
                      <span className="cb-muted">{item.desc}</span>
                      <span className="flex flex-none items-center gap-1">
                        {item.keys.map((k) => (
                          <kbd
                            key={k}
                            className="rounded-lg border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--cb-text)]"
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
