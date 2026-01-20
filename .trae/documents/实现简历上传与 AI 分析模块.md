我将为您实现简历模块的核心功能：从文件上传到 AI 智能分析的全流程。

## 后端开发计划 (Spring Boot)

1.  **数据模型 (Entity & Repository)**
    *   创建 `Resume` 实体类：存储文件路径、解析出的原始内容、AI 分析结果、评分等。
    *   创建 `ResumeRepository`：用于数据库操作。

2.  **文档解析服务 (Infrastructure)**
    *   实现 `DocumentParseService`：集成 **Apache Tika**，支持 PDF/Word 文档的文本提取。

3.  **AI 分析服务 (Service)**
    *   创建提示词模板 `resume-analysis.st`：定义 AI 分析的指令（如：提取技能、评估优缺点、给出改进建议）。
    *   实现 `ResumeGradingService`：调用 **Spring AI** 接口，将简历内容发送给 LLM 进行分析。

4.  **业务编排 (Service Layer)**
    *   实现 `ResumeService`：串联整个流程（存储文件 -> 解析文本 -> 调用 AI -> 保存结果）。

5.  **接口层 (Controller)**
    *   完善 `ResumeController`：提供上传接口（返回分析结果或任务ID）和查询详情接口。

## 前端开发计划 (React)

1.  **API 对接**
    *   完善 `api/resume.ts`：添加上传和获取详情的请求方法。

2.  **结果展示**
    *   更新 `ResumeDetailPage.tsx`：渲染 AI 返回的 Markdown 分析报告，展示雷达图（如有评分）。

## 验证计划
1.  启动后端，上传一份测试简历 (PDF)。
2.  验证数据库中是否存入了解析后的文本和 AI 生成的分析结果。
3.  在前端页面确认是否能正常显示分析报告。