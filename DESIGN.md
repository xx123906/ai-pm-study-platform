# DESIGN.md

## Design Tokens

### 色彩
- 主色：#2563EB (Blue 600) - 学习/科技感
- 主色浅：#3B82F6 (Blue 500) - 悬停状态
- 主色深：#1D4ED8 (Blue 700) - 强调
- 背景色(浅色)：#F8FAFC (Slate 50)
- 背景色(深色)：#0F172A (Slate 900)
- 卡片背景(浅色)：#FFFFFF
- 卡片背景(深色)：#1E293B (Slate 800)
- 文字主色(浅色)：#0F172A (Slate 900)
- 文字主色(深色)：#F1F5F9 (Slate 100)
- 成功色：#10B981 (Emerald 500) - 打卡完成
- 警告色：#F59E0B (Amber 500)
- 错误色：#EF4444 (Red 500)

### 字体
- 字体族：Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
- 中文回退："PingFang SC", "Microsoft YaHei", sans-serif

### 圆角
- 卡片：12px (rounded-xl)
- 按钮：8px (rounded-lg)
- 输入框：8px (rounded-lg)
- 小标签：6px (rounded-md)

### 阴影
- 卡片：0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)
- 悬浮卡片：0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)

## 布局与响应式
- 最大内容宽度：1280px (mx-auto)
- 移动端优先，断点：sm(640px), md(768px), lg(1024px), xl(1280px)
- 侧边导航在移动端折叠为底部导航栏

## 交互与状态
- 按钮悬停：轻微上移 transform translateY(-1px) + 阴影增强
- 卡片悬停：阴影增强 + 边框颜色变化
- 过渡动画：transition-all duration-200 ease-in-out
- 进度条动画：平滑过渡 width

## 设计禁忌
- 不使用渐变背景（保持简洁）
- 不使用过多装饰性元素
- 避免大面积使用红色/橙色（仅用于错误/警告状态）
- 避免过深的嵌套阴影
