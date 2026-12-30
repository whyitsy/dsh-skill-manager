# 发布流程

本文说明 `@kakoyo/dsh-skill-manager` 通过 Changesets、GitHub Actions 和 npm Trusted Publishing（OIDC）发布到 npm 的方式。日常发布不需要长期 `NPM_TOKEN`。

## 流程概览

1. 功能改动添加 changeset 文件。
2. 改动合入 `main` 后，`Publish` 工作流检查发布状态。
3. 存在待处理 changeset 时，工作流创建或更新 `Version Packages` PR。
4. 合并 `Version Packages` PR 后，工作流运行测试、打包并通过 OIDC 发布到 npm。
5. 发布成功后生成版本 tag 和 GitHub Release。

## 当前配置

### 包配置

- 包名：`@kakoyo/dsh-skill-manager`
- 发布访问级别：`publishConfig.access = "public"`
- Changesets 依赖：`@changesets/cli@3.2.0`
- 配置文件：[`.changeset/config.json`](../.changeset/config.json)
  - `baseBranch`: `main`
  - `access`: `public`
  - `changelog`: `@changesets/cli/changelog`
  - `stagedPublishing`: `false`

### 发布工作流

配置文件：[`.github/workflows/publish.yml`](../.github/workflows/publish.yml)

触发条件：推送到 `main`。

工作流分为四个 job：

| Job | 作用 | 权限 |
| --- | --- | --- |
| `select-mode` | 判断本次应进入 version、publish 还是 none | `contents: read` |
| `version` | 运行 Changesets 版本更新，创建或更新 Version Packages PR | `contents: write`、`pull-requests: write` |
| `pack` | 运行测试并生成待发布 tarball | `contents: read` |
| `publish` | 通过 npm Trusted Publishing 发布，创建 GitHub tag 和 Release | `contents: write`、`id-token: write` |

其他配置：

- `id-token: write` 只出现在 `publish` job。
- 使用 Node.js 24；发布前安装最新 npm CLI。
- 不配置 `NPM_TOKEN` 或其他 npm 长期凭据。
- 仓库 Actions 设置中已开启 “Allow GitHub Actions to create and approve pull requests”。

### npm Trusted Publisher

在 npm 的 `@kakoyo/dsh-skill-manager` 包设置中配置：

- Publisher：GitHub Actions
- Organization or user：`whyitsy`
- Repository：`dsh-skill-manager`
- Workflow filename：`publish.yml`
- Environment：留空
- Allowed actions：允许 `npm publish`

对应的 npm CLI 配置命令：

```bash
npm trust github @kakoyo/dsh-skill-manager \
  --file publish.yml \
  --repo whyitsy/dsh-skill-manager \
  --allow-publish
```

注意：`Workflow filename` 必须与 `.github/workflows/publish.yml` 的实际文件名一致。

## 首次初始化

首次发布需要先让包存在于 npm，再配置 Trusted Publisher。初始化流程已经完成：

1. 使用 npm 账号手动发布第一个版本：

   ```bash
   cd dsh-skill-manager
   npm login
   npm publish --access public
   ```

2. 按上一节配置 Trusted Publisher。

3. 合并 Changesets 创建的 `Version Packages` PR，工作流通过 OIDC 发布后续版本。

当前发布记录：

- `1.0.3`：首次手动发布
- `1.0.4`：首次通过 GitHub Actions OIDC 发布，带 provenance

## 日常发布

### 1. 添加 changeset

在功能分支中运行：

```bash
npm ci
npm run changeset
```

按提示选择版本类型（patch、minor 或 major）并填写变更说明。Changesets 会在 `.changeset/` 下生成一个 Markdown 文件，将其与代码改动一起提交。

### 2. 合并到 main

将普通 PR 合并到 `main` 后，`Publish` 工作流会：

- 发现待处理 changeset
- 运行 `changesets/action/version`
- 创建或更新 `Version Packages` PR

`Version Packages` PR 包含：

- `package.json` 版本号更新
- `CHANGELOG.md` 更新
- 已消费的 changeset 文件删除

版本号由 Changesets 维护，不需要在普通功能 PR 中手动修改。

### 3. 合并 Version Packages PR

合并 `Version Packages` PR 后，`Publish` 工作流会进入发布流程：

1. `select-mode` 判断存在待发布版本
2. `pack` 运行测试并打包
3. `publish` 使用 OIDC 发布到 npm
4. 创建版本 tag 和 GitHub Release

### 4. 验证发布

查看 npm 版本和标签：

```bash
npm view @kakoyo/dsh-skill-manager version dist-tags
```

查看发布工作流：

```bash
gh run list --repo whyitsy/dsh-skill-manager --workflow Publish --limit 3
```

发布成功后，npm 包会包含 provenance 信息。

## DSH 中的更新

通过 npm 安装插件后，DSH 会自动检查新版本：

- 安装命令：`dsh plugin --profile web add @kakoyo/dsh-skill-manager`
- 打开插件详情页的“版本信息”可查看当前版本与更新检查结果
- 新版本发布后，DSH 会显示可更新版本和升级入口

插件自身不需要实现更新检查或自动更新逻辑。

## 相关文件

- [`package.json`](../package.json)
- [`CHANGELOG.md`](../CHANGELOG.md)
- [`.changeset/config.json`](../.changeset/config.json)
- [`.github/workflows/publish.yml`](../.github/workflows/publish.yml)
- [`.github/workflows/test.yml`](../.github/workflows/test.yml)
