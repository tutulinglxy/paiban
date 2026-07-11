# 平安值守系统 - 功能改动记录

## 改动概述
实现管理端与组员端的数据互通联动，包括安全知识库、排班表、审批中心三大模块。

---

## 最新修复（审批通过后排班未同步问题）

### 问题描述
三种审批（请假/调班/换班）在管理端通过后，排班表没有同步更新。

### 根本原因
排班数据使用 `toISOString().slice(0, 10)` 生成日期，这是 **UTC 时间**。在 UTC+8 时区，凌晨 0-8 点之间 UTC 日期比本地日期少一天。而组员端表单使用 `<input type="date">`，返回的是**本地日期**。两者不匹配导致 `applyApprovalToSchedule` 中日期比较失败，排班记录无法被修改。

### 修复文件清单

1. **`src/data/schedule.ts`**
   - 将 `fmt()` 函数从 `toISOString()` 改为本地日期格式化
   - 确保生成的排班日期为本地日期（YYYY-MM-DD）

2. **`src/hooks/use-schedule-store.ts`**
   - `applyApprovalToSchedule` 函数添加详细 console.log 调试日志
   - 请假类型日期比较从 `Date` 对象改为字符串比较，避免时区偏差
   - 日志输出：审批数据、成员排班记录、实际修改记录数

3. **`src/pages/MemberPages/MemberSchedulePage.tsx`**
   - `getDaysInMonth` 函数中日历日期生成从 `toISOString()` 改为本地日期格式化

4. **`src/pages/SchedulePage/SchedulePage.tsx`**
   - `getDaysInMonth` 函数中日历日期生成改为本地日期格式化
   - 排班录入默认日期改为本地日期格式化

### 测试方法
- 清除旧缓存：浏览器控制台执行 `localStorage.removeItem('__global_police_schedule')`
- 刷新页面后重新提交审批
- 控制台查看 `[排班同步]` 日志确认排班修改记录数

---

---

## 一、新增文件（共享状态管理）

### 1.1 排班共享 Store
- **文件**: `src/hooks/use-schedule-store.ts`
- **功能**: 管理端发布排班后，组员端自动同步加载
- **存储键**: `__global_police_schedule` (localStorage)

### 1.2 审批共享 Store
- **文件**: `src/hooks/use-approval-store.ts`
- **功能**: 组员端提交审批 → 管理端审核 → 组员端状态同步
- **存储键**: `__global_police_approvals` (localStorage)

### 1.3 知识库共享 Store（原有）
- **文件**: `src/hooks/use-knowledge-store.ts`
- **功能**: 管理端发布知识 → 组员端实时查看
- **存储键**: `__global_police_knowledges` (localStorage)

---

## 二、管理端页面修改

### 2.1 排班管理页面
- **文件**: `src/pages/SchedulePage/SchedulePage.tsx`
- **改动**: 
  - 接入 `use-schedule-store`，数据存储到 localStorage
  - 【发布排班】按钮调用 `publishSchedules()` 下发数据

### 2.2 审批中心页面
- **文件**: `src/pages/ApprovalPage/ApprovalPage.tsx`
- **改动**: 
  - 接入 `use-approval-store`，审核操作实时同步
  - 无新建审批按钮，仅查看和审核

### 2.3 工作台首页
- **文件**: `src/pages/HomePage/HomePage.tsx`
- **改动**: 
  - 接入 `use-approval-store`，待审批数量实时同步
  - 主标题改为：`平安值守管理端`

---

## 三、组员端页面修改

### 3.1 安全知识库页面
- **文件**: `src/pages/MemberPages/MemberKnowledgePage.tsx`
- **改动**: 
  - 与管理端样式完全一致（分类栏、搜索、列表、详情弹窗）
  - 仅移除编辑功能，只读查看
  - 接入 `use-knowledge-store` 共享数据

### 3.2 排班表页面
- **文件**: `src/pages/MemberPages/MemberSchedulePage.tsx`
- **改动**: 
  - 筛选栏改为两个标签按钮：「本人排班表」「全部成员排班表」
  - 默认激活「本人排班表」，仅展示当前登录用户排班
  - 接入 `use-schedule-store`，自动接收管理端发布的排班
  - 无新增/编辑按钮，只读查看

### 3.3 审批中心页面
- **文件**: `src/pages/MemberPages/MemberApprovalPage.tsx`
- **改动**: 
  - 接入 `use-approval-store`，提交审批实时同步到管理端
  - 【新建审批】悬浮按钮，可撤回未审核单据
  - 仅查看本人发起的审批，无审核权限

---

## 四、数据同步机制

### 4.1 同步方式
- **存储**: localStorage（浏览器本地存储）
- **事件**: CustomEvent + storage 事件
- **效果**: 同一浏览器内不同标签页实时同步

### 4.2 联动规则
| 模块 | 操作端 | 接收端 | 同步方式 |
|------|--------|--------|----------|
| 知识库 | 管理端发布 | 组员端查看 | localStorage 实时 |
| 排班表 | 管理端发布 | 组员端查看 | localStorage 实时 |
| 审批中心 | 组员端提交 | 管理端审核 | localStorage 实时 |
| 审批中心 | 管理端审核 | 组员端查看状态 | localStorage 实时 |

### 4.3 注意事项（服务器部署）
> 当前实现基于浏览器 localStorage，存在以下局限性：
> - 不同浏览器之间数据不互通
> - 不同设备之间数据不互通
> - 用户清理浏览器数据后，数据会丢失
> - 无法支持多用户同时在线协作
>
> **如需部署到服务器供多人使用**，需要增加后端数据库和 API 接口，替换 localStorage 方案。
