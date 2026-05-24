---
name: feedback-save-command
description: "用户说\"保存\"时的标准操作流程"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 07ebb531-5dfe-4b3a-bab8-11bf70ab05ff
---

**规则**：当用户说"保存"时，按以下流程执行：

1. **检查项目 memory 目录**是否有 `.md` 记忆文件
   - 有 → 把本次会话有价值的信息（bug修复、决策、教训）写入对应的 memory 文件
   - 没有 → 问用户"项目还没有记忆文件，要创建在哪里？"

2. **如果在写项目代码**（有 git 仓库）→ 检查 `git status`，如有改动则提交并推送

3. **记忆文件已自动加载**（MEMORY.md 中的索引），不需要每次手动说"读取记忆"

**Why**：用户希望一键完成"记知识点 + 提交代码"的收尾操作，避免每次都要说"保存记忆"和"上传git"两句。

**How to apply**：听到"保存"就触发，先记忆后代码，两者都要做。
