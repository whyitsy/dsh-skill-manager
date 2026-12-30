# 插件仓库 npm 发布流程

本文描述通用的插件仓库 npm 发布流程：使用 Changesets 管理版本和变更日志，由 GitHub Actions 完成构建、测试与发布，并通过 npm Trusted Publishing（OIDC）完成认证。

## 1. 前置准备

### npm 账号与包信息

- npm 账号拥有目标包 scope 的发布权限。
- npm 账号已开启 2FA。
- `package.json` 中的包名包含在已拥有的 scope 下，版本号符合 semver。
- 包不是私有包，且声明公开访问：

```json
{
  "publishConfig": {
    "access": "public"
  }
}
```

- `files`（或 `.npmignore`）包含插件运行所需文件、构建产物、README 和 LICENSE。
- `repository.url` 指向对应的 GitHub 仓库。
- 插件自身的包元数据、入口和兼容性声明完整有效。
- 已确认构建命令和测试命令可执行。

### 运行环境

- Node.js `>= 22.14.0`
- npm CLI `>= 11.5.1`（Trusted Publishing 要求）
- 如需使用 `npm trust` CLI 管理可信发布者，npm CLI 需 `>= 11.15.0`

## 2. 首次发布

Trusted Publisher 只能绑定已存在于 npm 的包，因此首个版本需要在本地手动发布一次。

```bash
npm login
npm test
npm pack --dry-run
npm publish --access public
```

- `npm login` 和 `npm publish` 会按账号要求完成 2FA。
- `npm pack --dry-run` 用于确认发布包内容不包含多余文件，也不缺少运行文件。
- `--access public` 用于公开的 scoped 包。
- 首次手动发布后，npm 上会存在该包，可以继续配置 Trusted Publisher 和自动发布。

## 3. 配置 Trusted Publisher

在 npm 包页面进入 **Settings → Trusted publishing**，添加 GitHub Actions：

- Organization or user：GitHub 仓库所有者
- Repository：GitHub 仓库名
- Workflow filename：发布工作流文件名，例如 `publish.yml`
- Environment：按需填写；留空时工作流不能声明不匹配的 environment
- Allowed actions：允许直接 `npm publish`

也可以使用 npm CLI：

```bash
npm trust github <scope>/<package> \
  --file <workflow-file> \
  --repo <owner>/<repo> \
  --allow-publish
```

说明：

- Workflow filename 必须与仓库 `.github/workflows/` 下的实际文件名一致。
- 后续不需要在 GitHub Secrets 中配置 `NPM_TOKEN`。
- 发布 job 需要 `id-token: write` 权限，并使用 GitHub-hosted runner。
- 公开仓库和公开包通过 OIDC 发布时会自动生成 provenance。
- 使用 Changesets 时需要开启 **Allow GitHub Actions to create and approve pull requests**，否则自动化流程无法创建 Version Packages PR。

## 4. 配置 Changesets

为仓库添加 Changesets：

```bash
npm install --save-dev @changesets/cli
npx changeset init
```

调整 `.changeset/config.json`：

- `baseBranch`：主分支，例如 `main`
- `access`：`public`
- `changelog`：所需的 changelog 生成方式
- `commit`：按团队流程设置

每个需要发布的改动都在 `.changeset/` 下添加 changeset 文件。Changesets 会根据 changeset 中的 patch、minor 或 major 决定下一个版本号，并在 Version Packages PR 中更新 `package.json` 和 `CHANGELOG.md`。

版本号由 Changesets 维护，普通功能 PR 不手动修改发布版本。

## 5. 配置 GitHub Actions

发布工作流由推送到主分支触发，例如：

```yaml
on:
  push:
    branches:
      - main
```

推荐使用 Changesets 官方 Action，并把工作拆成四步：

| Job | 作用 | 所需权限 |
| --- | --- | --- |
| select-mode | 判断本次应该执行版本更新、发布，还是跳过 | `contents: read` |
| version | 创建或更新 Version Packages PR | `contents: write`、`pull-requests: write` |
| pack | 运行测试并打包待发布内容 | `contents: read` |
| publish | 通过 OIDC 发布到 npm，创建 tag 和 GitHub Release | `contents: write`、`id-token: write` |

配置要点：

- 工作流顶层使用最小权限，例如 `permissions: {}`，在各自 job 上显式声明权限。
- `id-token: write` 只授予真正执行发布的 job。
- 使用 Node.js 24，并在发布前安装满足 Trusted Publishing 要求的 npm CLI。
- 在打包或发布前运行测试。
- 发布步骤通过 `npm publish` 执行，不注入 `NPM_TOKEN`。
- 使用 `changesets/action` 的子 action，例如 `select-mode`、`version`、`pack`、`publish`，便于隔离版本 PR 和发布权限。

工作流的主要分支：

- 主分支存在待处理 changeset：创建或更新 Version Packages PR。
- 没有待处理 changeset，且当前版本尚未发布：进入打包和发布流程。
- 没有待处理 changeset，且当前版本已经发布：跳过。

## 6. 日常发布流程

1. 在功能分支中运行：

   ```bash
   npm run changeset
   ```

   或：

   ```bash
   npx changeset
   ```

2. 选择 patch、minor 或 major，填写变更说明，并提交生成的 `.changeset/*.md` 文件。
3. 将功能 PR 合并到主分支。
4. GitHub Actions 自动创建或更新 Version Packages PR。
5. 审核并合并 Version Packages PR。
6. 发布工作流自动运行：

   - 测试
   - 打包
   - 通过 OIDC 发布到 npm
   - 更新 npm `latest` dist-tag
   - 创建 git tag 和 GitHub Release

7. 验证发布结果：

   ```bash
   npm view <scope>/<package> version dist-tags
   npm view <scope>/<package>@<version> dist.attestations
   ```

   也可以在 GitHub Actions 页面查看最近一次发布工作流记录。

## 7. 发布后行为

- 用户通过 npm 安装包即可获得新版本。
- 支持 npm 自动更新的宿主平台可以根据 npm 上的新版本提示升级。
- 插件自身不需要实现版本检查或自动更新逻辑。
- 首个版本由本地手动发布；后续版本统一由信任的 GitHub Actions 工作流发布。

## 参考文档

- [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers)
- [npm trust CLI](https://docs.npmjs.com/cli/v12/commands/npm-trust)
- [Changesets 自动化指南](https://changesets.dev/guide/automating)
- [changesets/action](https://github.com/changesets/action)
