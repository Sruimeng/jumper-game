# Jumper Game - TypeScript Edition

一个使用 Three.js 和 TypeScript 开发的 3D 跳一跳游戏。

## 项目特点

- **TypeScript**: 完整的类型安全开发体验
- **现代构建工具**: 使用 Vite 进行快速开发和构建
- **模块化架构**: 清晰的代码组织和职责分离
- **响应式设计**: 支持桌面和移动设备
- **现代Web标准**: ES6+ 模块、现代CSS、WebGL渲染

## 技术栈

- **渲染引擎**: Three.js
- **编程语言**: TypeScript 5.x
- **构建工具**: Vite
- **包管理**: pnpm
- **代码规范**: ESLint + Prettier
- **样式**: 现代CSS

## 项目结构

```
src/
├── components/          # React组件（如果有）
├── constants/          # 游戏配置和常量
├── game/              # 游戏核心逻辑
├── styles/            # 样式文件
├── types/             # TypeScript类型定义
├── utils/             # 工具函数
└── main.ts            # 应用入口点

assets/
├── models/            # 3D模型文件(.obj)
└── textures/          # 纹理图片(.png, .jpg)
```

## 快速开始

### 环境要求

- Node.js ≥ 20
- pnpm ≥ 8

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
pnpm run dev
```

打开浏览器访问 `http://localhost:3000`

### 构建生产版本

```bash
pnpm run build
```

构建结果会输出到 `dist/` 目录

### 代码检查

```bash
# 类型检查
pnpm run type-check

# 代码格式化
pnpm run format

# 代码检查
pnpm run lint
```

## 游戏玩法

1. **点击/触摸屏幕** 开始蓄力
2. **松开** 进行跳跃
3. **精准落地** 获得额外分数
4. **避免掉落** 保持游戏继续

## 配置说明

游戏配置位于 `src/constants/game-config.ts` 中，可以调整：

- 摄像头参数
- 物理引擎设置
- 游戏对象属性
- 视觉效果参数

## 开发说明

### 类型定义

项目使用严格的 TypeScript 配置，包括：
- 严格的类型检查
- 不允许隐式 any
- 必须显式函数返回值类型
- 完整的类型定义文件

### 代码规范

- 使用 ESLint 进行代码检查
- 使用 Prettier 进行代码格式化
- 遵循 Airbnb 代码风格指南
- 强制一致的命名规范

### 模块系统

- 使用 ES6 模块系统
- 支持路径别名 `@/*`
- 动态导入支持
- Tree-shaking 优化

## 性能优化

- 使用 Vite 进行快速开发构建
- 自动代码分割
- 资源懒加载
- 优化的渲染循环

## 浏览器兼容性

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## 扩展开发

### 添加新模型

1. 将 `.obj` 文件放入 `src/assets/models/`
2. 将纹理文件放入 `src/assets/textures/`
3. 在 `GAME_CONFIG` 中添加对应的文件名
4. 重启开发服务器

### 添加新功能

1. 创建对应的 TypeScript 文件
2. 添加必要的类型定义
3. 在 `main.ts` 中集成新功能
4. 运行测试确保兼容性

## 许可证

MIT License