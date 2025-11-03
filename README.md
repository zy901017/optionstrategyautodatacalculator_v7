# Option Strategy v4.3.1（WYSIWYG + 对冲腿 + 调整提示 + 策略注释）

- **所见即所得**：Δ/Θ/Vega 都按期权链原值填写（带正负）。
- **卖腿自动 Short**：卖腿链上值自动翻号计入净值（无需手动加负号）。
- **对冲腿**：0–2 条，按 Long/Short 自动翻号。
- **输出**：净Δ/净Θ/净Vega、IV结构差（近-远）、评分、推荐策略、风险提示、**调整/移仓提示**、**策略注释**。

## 使用
```bash
npm i
npm run dev
```
部署到 Vercel：推到 GitHub → Vercel Import。

