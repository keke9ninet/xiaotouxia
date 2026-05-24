---
name: feedback-ask-before-edit
description: 用户要求：对文件做任何操作之前必须先解释并得到确认
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 07ebb531-5dfe-4b3a-bab8-11bf70ab05ff
---

**规则**：对文件做任何操作（Edit、Write、删除、创建）之前，必须先向用户解释要做什么、为什么这样做，并等待用户明确同意后才能执行。

**Why**：用户是新手项目经理，需要理解每一步操作；同时用户希望对项目代码有完全的控制权。

**How to apply**：
- 每次想改文件时，先说"我想改 X 文件，因为 Y，具体会做 Z"，等用户回复"可以"/"行"之后再动手
- 读文件（Read、Glob、Grep）不需要确认，可以随时执行
- 运行测试、启动服务等非文件修改操作不需要确认
- 即使用户之前同意过类似操作，每次修改前仍需确认
- 如果用户说"直接做"或"不用问"，才可以跳过确认
