# `@local/lynxon-ui`

DSH 通用 Web UI 定制插件，用于集中承载不改 DSH 源码的界面优化。

## 当前功能

### 隐藏上下文注入（`context`）节点与空过程组

`@deepseek-ai/dsh-client-ui-chat` 在插槽 `conversation.chat.node` 上以默认优先级（`0`）注册 `key: "context"` 的渲染器 `ContextMessageNodeView`。本插件在客户端入口 [`lib/client.js`](lib/client.js) 中：

1. 以 `priority: -1` 注册同名 `key: "context"` 组件并返回 `null`，从而覆盖原渲染器；
2. 注入样式隐藏 `[data-chat-flow-kind="context"]` 占位节点，以及内容全为空的 `[data-step-process]` 过程组，避免「已注入上下文」空组或组内空档。

> 说明：本插件作用于整个 DSH Web 客户端；若某轮同时包含思考或工具调用，仅隐藏其中的上下文注入行，不影响正常过程展示。

## 安装与启用

```bash
pnpm dsh plugin --profile <profile> add /Users/mumulife/Code/projects/lynxon-agent-rc3/fork-plugins/lynxon-ui
```

并在该 profile 的 `cordis.patch.yml` 的 `- insert:` 中加入：

```yaml
- insert:
    - id: lynxon-ui
      name: '@local/lynxon-ui'
```

若需临时停用，在 `cordis.patch.yml` 中给该条目加上 `disabled: true` 并重启 DSH 即可。

## 测试

在 `lynxon-agent-rc3` 仓库根目录执行：

```bash
pnpm vitest run --config fork-plugins/lynxon-ui/vitest.config.ts
```
