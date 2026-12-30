# DSH Skill Manager

一个用于在运行时安装、分组、选择和管理的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件（`dsh-plugin`）。

[English](README.md) | 简体中文

## 界面截图

### 技能管理页面

![技能管理页面](docs/screenshots/skills-page-zh.png)

### 从本地目录或 Git 地址安装技能

![安装技能](docs/screenshots/install-git-zh.png)

### 为单个会话选择注入的技能

![会话技能选择](docs/screenshots/session-skills-zh.png)

## 功能

- 从本地目录或 Git URL 安装技能，可选分支/标签/提交和仓库内子目录。
- 安装范围：全局、工作区、项目。
- 运行时查看技能，并删除托管技能或用户目录中的文件技能；内置和插件提供的技能保持只读。
- 按工作区和会话选择注入哪些技能。
- 用可拖拽的树管理技能：新建/重命名分组；拖到节点上部在其前面插入，拖到中间设为子节点，拖到下部在其后面插入（横条标记插入位置）；折叠节点；恢复默认分类分组。
- 左侧栏入口 **技能skill**，输入框下方显示当前会话的 **技能 N/M** 控制。

## 安装

在 DSH Web 中打开 **插件 → 添加插件**，填写 npm 包名：

```text
@kakoyo/dsh-skill-manager
```

或通过命令行：

```bash
dsh plugin --profile web add @kakoyo/dsh-skill-manager
```

确认 **Skill manager** 已在 **插件** 页面启用，然后刷新浏览器页面。通过 npm 安装后，DSH 插件页面会检查更新版本。

也支持 GitHub 来源，但需要手动更新：

```text
github:whyitsy/dsh-skill-manager
```

本地开发：

```bash
git clone https://github.com/whyitsy/dsh-skill-manager.git
dsh plugin --profile web add link:./dsh-skill-manager
```

## 要求

- DeepSeek Harness `^0.4.1-alpha.1`
- 从 Git URL 安装时需要 Host 上有 `git`

## 许可证

MIT
