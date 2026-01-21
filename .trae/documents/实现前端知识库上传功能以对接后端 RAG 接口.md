### 现状分析
后端已经准备好了上传接口 `POST /api/knowledge-base/upload`，但前端目前没有页面来使用这个功能。现有的 `UploadPage.tsx` 是专门用来传简历的。

为了让你能上传知识库文档（比如面试题库、技术标准），我们需要在前端开发一套新的界面。

### 开发计划

1.  **定义前端 API**:
    *   创建 `frontend/src/api/knowledge.ts`。
    *   封装 `uploadKnowledgeDocument` 方法，调用后端的 `/api/knowledge-base/upload` 接口。

2.  **创建知识库上传页面**:
    *   新建 `frontend/src/pages/KnowledgeBasePage.tsx`。
    *   复用之前的拖拽上传组件 UI（因为你觉得它很漂亮）。
    *   修改提示文案，明确这是“知识库上传”。
    *   **不同点**: 知识库上传不需要跳转到详情页，只需要显示“上传成功，已加入向量库”的提示即可。

3.  **配置路由**:
    *   在 `App.tsx` 中，将 `/knowledge` 路由指向这个新页面（目前是一个占位符）。

### 预期效果
完成后，你点击侧边栏的“知识库”，就能看到一个上传界面。上传 PDF/Markdown 后，系统会提示“处理完成”，此时你的文档就已经变成了 Vector 存入数据库，接下来的简历分析就能参考它了。