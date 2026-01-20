### 错误原因分析

你遇到的错误 `org.stringtemplate.v4.compiler.STException: invalid character` 是因为 Spring AI 底层使用 `StringTemplate` 引擎来解析 Prompt 模板文件 (`.st`)。

在 `StringTemplate` 语法中，花括号 `{` 和 `}` 是**保留字符**，用于定义变量占位符（如 `{resume_content}`）。

然而，你的 Prompt 模板中包含了大量的**JSON 示例**，这些 JSON 结构也使用了 `{` 和 `}`。
例如：
```json
{
  "overallScore": ...
}
```
解析器会将这些 JSON 的花括号误认为是变量占位符的开始或结束，从而导致解析失败，抛出 `The template string is not valid` 异常。

### 解决方案

为了解决这个问题，我们需要对模板中**作为普通字符使用的花括号**进行转义。
在 `StringTemplate` 中，转义字符是反斜杠 `\`。

**修改计划**：
1.  **转义左花括号**: 将 `{` 替换为 `\{`
2.  **转义右花括号**: 将 `}` 替换为 `\}`
3.  **保留变量占位符**: 仅保留 `{resume_content}` 不变，因为这是真正的变量。

**示例修改**：
*   原代码: `JSON 结构必须严格包含以下字段： {`
*   修改后: `JSON 结构必须严格包含以下字段： \{`

我将立即为你修改 `resume-analysis.st` 文件，修复所有的花括号转义问题。