我将按照你提供的详细要求，重写简历分析的 Prompt 模板。

### 修改计划

1.  **更新 Prompt 模板文件**
    *   **文件**: [resume-analysis.st](file:///d%3A/trae/springai/interview-guide/app/src/main/resources/prompts/resume-analysis.st)
    *   **内容**: 将现有的简单 Prompt 替换为你提供的结构化、专家级的 Prompt。
    *   **角色定义**: 资深技术架构师、工程管理专家及高级技术人才顾问。
    *   **评分标准**: 细化为 projectTechDepth (40), skillMatchScore (20), contentScore (15), structureScore (15), expressionScore (10)。
    *   **输出格式**: 严格的 JSON 格式，便于前端解析和展示。

2.  **验证 JSON 输出**
    *   Prompt 中会显式要求 "必须输出严谨的 JSON 格式"，并给出具体的 JSON 结构定义。

3.  **注意**:
    *   虽然用户提供了详细的 prompt，但我会将其转换为适合 Spring AI `PromptTemplate` 使用的格式（保留 `{resume_content}` 占位符）。
    *   原代码中的 `ResumeGradingService` 期望返回的是 String，目前逻辑是直接存储到数据库。如果后续前端需要结构化展示，建议后续再解析 JSON；目前先保证 AI 返回的是用户期望的 JSON 字符串。

**确认后，我将立即更新 prompt 模板文件。**