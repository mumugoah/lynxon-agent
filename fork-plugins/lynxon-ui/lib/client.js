window.__ModuleLoader__.load({
  id: "@local/lynxon-ui",
  factory: () => {
    const STYLE_ID = "local-lynxon-ui-style";
    const CSS_TEXT = [
      '[data-chat-flow-kind="context"] { display: none !important; }',
      '[data-step-process]:not(:has([data-step-process-content] > :not([data-chat-flow-kind="context"]):not([hidden]))) { display: none !important; }',
    ].join("\n");

    function HideContextNode() {
      return null;
    }

    const inject = ["slots"];

    function apply(ctx) {
      if (typeof document !== "undefined" && document.head !== null) {
        let style = document.getElementById(STYLE_ID);
        if (style === null) {
          style = document.createElement("style");
          style.id = STYLE_ID;
          style.textContent = CSS_TEXT;
          document.head.appendChild(style);
        }
        ctx.on?.("dispose", () => {
          document.getElementById(STYLE_ID)?.remove();
        });
      }

      ctx.slots.inject("conversation.chat.node", () =>
        ctx.slots.register(
          { name: "conversation.chat.node", key: "context", priority: -1 },
          HideContextNode,
        ),
      );
    }

    return { apply, inject };
  },
});
