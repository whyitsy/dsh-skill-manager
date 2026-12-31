window.__ModuleLoader__.load({
  id: '@kakoyo/dsh-skill-manager',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useState } = React

    const NS = 'skillManager'
    const PANEL_ID = 'skill-manager'
    const ROUTE = '/api/skill-manager'

    const EN = {
      panel: '技能skill',
      title: 'Skill manager',
      subtitle: 'Install, review, and scope the skills injected into each workspace and session.',
      back: 'Back to conversation',
      workspace: 'Workspace',
      refresh: 'Refresh',
      install: 'Install skill…',
      newWorkspace: 'New workspace with skills…',
      newSession: 'New session with skills…',
      noWorkspace: 'No workspaces yet',
      noWorkspaceHint: 'Create a workspace first, then choose its default injected skills.',
      loading: 'Loading skills…',
      empty: 'No skills are available in this context.',
      error: 'Request failed: {message}',
      retry: 'Retry',
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved',
      removed: 'Removed',
      remove: 'Remove',
      confirmRemove: 'Confirm remove',
      removing: 'Removing…',
      workspaceDefaults: 'Workspace default injection',
      modeAll: 'Inject all available skills',
      modeSelected: 'Inject only selected skills',
      applyToWorkspace: 'Save changes',
      applyToWorkspaceHint: 'Saves the current injection selection; grouping and hierarchy changes save automatically.',
      changeFolder: 'Change folder',
      otherLibrary: 'Other managed skills',
      readOnly: 'Read-only source',
      managed: 'Managed',
      external: 'External',
      categoryManaged: 'Managed',
      categoryBuiltin: 'DSH built-in',
      categoryPlugin: 'Plugin',
      categoryUser: 'User installed',
      categoryProject: 'Project',
      categoryExternal: 'External',
      scopeGlobal: 'Global',
      scopeWorkspace: 'Workspace',
      scopeProject: 'Project',
      modelOnly: 'model only',
      userOnly: 'user only',
      disabled: 'disabled',
      noDescription: 'No description',
      noSkillsSelected: 'No skills selected',
      installTitle: 'Install skill',
      installDesc: 'Copy a skill directory (or a directory containing several skill folders) into the managed runtime library.',
      sourcePath: 'Source path on this machine',
      browse: 'Browse…',
      directoryPickerTitle: 'Choose a directory',
      directoryPickerDesc: 'Browse directories on the Host. Open a child folder or choose the current folder.',
      directoryPickerHome: 'Home',
      directoryPickerLoading: 'Loading directories…',
      directoryPickerEmpty: 'No subdirectories',
      directoryPickerUnavailable: 'Directory browsing is unavailable in this client.',
      chooseCurrent: 'Choose this folder',
      inspect: 'Inspect',
      inspecting: 'Inspecting…',
      scope: 'Install scope',
      scopeGlobalHint: 'Available in every session',
      scopeWorkspaceHint: 'Available only in the selected workspace',
      scopeProjectHint: 'Available only in this project (nearest .git root or the selected directory)',
      projectPath: 'Project directory',
      replace: 'Replace an already managed skill with the same name',
      installing: 'Installing…',
      installAction: 'Install',
      foundSkills: 'Found {count} skill(s)',
      installedNotice: 'Installed {names}',
      selectWorkspace: 'Select a workspace',
      newWorkspaceTitle: 'New workspace',
      newWorkspaceDesc: 'Choose the skills new sessions in this workspace should inject by default.',
      workspacePath: 'Directory',
      create: 'Create',
      creating: 'Creating…',
      workspaceSkills: 'Default injected skills',
      newSessionTitle: 'New session',
      newSessionDesc: 'Choose the skills this new session injects. You can change this later from the composer.',
      sessionModeInherit: 'Inherit workspace default',
      sessionModeAll: 'Inject all available skills',
      sessionModeSelected: 'Inject only selected skills',
      inheritSummary: 'Workspace default: {summary}',
      workspaceSummaryAll: 'all {count} skills',
      workspaceSummarySelected: '{count} selected',
      sessionCreated: 'New session opened',
      deleteError: 'Could not remove skill: {message}',
      pill: 'Skills',
      pillTitle: 'Skills injected in this session',
      sessionSettingsTitle: 'Select injected skills',
      sessionSettingsDesc: 'This changes which skills are advertised and loadable for this session from the next step on.',
      customSkills: 'Selected skills',
      inheritHelp: 'No session override. This session follows its workspace default.',
      loadedCount: '{allowed} of {total} injected',
      sourceType: 'Source type',
      sourceLocal: 'Local directory',
      sourceGit: 'Git URL',
      gitUrl: 'Git URL',
      gitRef: 'Branch, tag, or commit (optional)',
      gitSubdir: 'Subdirectory inside the repository (optional)',
      gitUrlPlaceholder: 'https://github.com/owner/repo.git or github:owner/repo',
      gitRefPlaceholder: 'main / v1.2.0 / full commit',
      gitSubdirPlaceholder: 'skills or packs/my-skill',
      sourceGitHint: 'The repository is cloned to a temporary directory, inspected, then copied into the managed library. Relative subdirectories cannot escape the repository.',
      treeHint: 'Drag a group or skill onto the upper area of another node to insert it before, onto the middle to make it a child, or onto the lower area to insert it after (a horizontal bar shows the insertion point). Drop on the root strip to move it to the top level.',
      newGroup: 'New group',
      newSubgroup: 'Add subgroup',
      renameGroup: 'Rename',
      deleteGroup: 'Delete group',
      resetTree: 'Restore default grouping',
      resetTreeConfirm: 'Restore the default category and parent-child grouping?',
      rootDrop: 'Drop here to move to the top level',
      groupNamePrompt: 'Group name',
      groupNameDefault: 'Group',
      groupNameDialogDesc: 'Enter a name for this group.',
      confirmAction: 'Confirm',
      deleteGroupConfirm: 'Delete this group? Its child groups and skills move to its parent.',
      treeSaved: 'Grouping saved',
      treeReset: 'Default grouping restored',
      dropInvalid: 'That move would create an invalid or circular hierarchy.',
      emptyGroup: 'Empty group',
      expandGroup: 'Expand group',
      collapseGroup: 'Collapse group',
    }

    const ZH = {
      panel: '技能skill',
      title: '技能管理',
      subtitle: '安装、查看并控制每个工作区和会话注入哪些技能。',
      back: '返回会话',
      workspace: '工作区',
      refresh: '刷新',
      install: '安装技能…',
      newWorkspace: '新建工作区并选择技能…',
      newSession: '新建会话并选择技能…',
      noWorkspace: '还没有工作区',
      noWorkspaceHint: '先创建一个工作区，再选择它默认注入的技能。',
      loading: '正在加载技能…',
      empty: '当前上下文没有可用技能。',
      error: '请求失败：{message}',
      retry: '重试',
      close: '关闭',
      cancel: '取消',
      save: '保存',
      saving: '正在保存…',
      saved: '已保存',
      removed: '已删除',
      remove: '删除',
      confirmRemove: '确认删除',
      removing: '正在删除…',
      workspaceDefaults: '工作区默认注入',
      modeAll: '注入所有可用技能',
      modeSelected: '仅注入所选技能',
      applyToWorkspace: '保存变动',
      applyToWorkspaceHint: '保存当前注入选择；分组和层级修改会自动保存。',
      changeFolder: '更换文件夹',
      otherLibrary: '其他托管技能',
      readOnly: '只读来源',
      managed: '托管',
      external: '外部',
      categoryManaged: '托管',
      categoryBuiltin: 'DSH 内置',
      categoryPlugin: '插件提供',
      categoryUser: '用户安装',
      categoryProject: '项目',
      categoryExternal: '外部',
      scopeGlobal: '全局',
      scopeWorkspace: '工作区',
      scopeProject: '项目',
      modelOnly: '仅模型',
      userOnly: '仅用户',
      disabled: '已禁用',
      noDescription: '无描述',
      noSkillsSelected: '未选择技能',
      installTitle: '安装技能',
      installDesc: '把一个技能目录（或包含多个技能目录的集合）复制到托管运行时库。',
      sourcePath: '宿主机上的源路径',
      browse: '浏览…',
      directoryPickerTitle: '选择目录',
      directoryPickerDesc: '浏览 Host 上的目录；可以进入子目录，或选择当前目录。',
      directoryPickerHome: '主目录',
      directoryPickerLoading: '正在加载目录…',
      directoryPickerEmpty: '没有子目录',
      directoryPickerUnavailable: '当前客户端无法浏览目录。',
      chooseCurrent: '选择当前目录',
      inspect: '检查',
      inspecting: '正在检查…',
      scope: '安装范围',
      scopeGlobalHint: '所有会话可见',
      scopeWorkspaceHint: '仅在所选工作区可见',
      scopeProjectHint: '仅在指定项目可见（最近的 .git 根目录或所选目录）',
      projectPath: '项目目录',
      replace: '覆盖已托管的同名技能',
      installing: '正在安装…',
      installAction: '安装',
      foundSkills: '发现 {count} 个技能',
      installedNotice: '已安装：{names}',
      selectWorkspace: '请选择工作区',
      newWorkspaceTitle: '新建工作区',
      newWorkspaceDesc: '选择该工作区新会话默认注入的技能。',
      workspacePath: '目录',
      create: '创建',
      creating: '正在创建…',
      workspaceSkills: '默认注入技能',
      newSessionTitle: '新建会话',
      newSessionDesc: '选择这个新会话要注入的技能，之后也可以在输入框下方修改。',
      sessionModeInherit: '继承工作区默认',
      sessionModeAll: '注入所有可用技能',
      sessionModeSelected: '仅注入所选技能',
      inheritSummary: '工作区默认：{summary}',
      workspaceSummaryAll: '全部 {count} 个技能',
      workspaceSummarySelected: '已选 {count} 个',
      sessionCreated: '已打开新会话',
      deleteError: '删除技能失败：{message}',
      pill: '技能',
      pillTitle: '本会话注入的技能',
      sessionSettingsTitle: '选择注入的技能',
      sessionSettingsDesc: '从下一步开始，只有所选技能会出现在模型目录中并可被加载。',
      customSkills: '所选技能',
      inheritHelp: '不设置会话覆盖，本会话跟随工作区默认。',
      loadedCount: '{allowed}/{total} 已注入',
      sourceType: '来源类型',
      sourceLocal: '本地目录',
      sourceGit: 'Git URL',
      gitUrl: 'Git 地址',
      gitRef: '分支、标签或提交（可选）',
      gitSubdir: '仓库内子目录（可选）',
      gitUrlPlaceholder: 'https://github.com/owner/repo.git 或 github:owner/repo',
      gitRefPlaceholder: 'main / v1.2.0 / 完整 commit',
      gitSubdirPlaceholder: 'skills 或 packs/my-skill',
      sourceGitHint: '仓库会先克隆到临时目录，检查后再复制到托管库；相对子目录不能逃逸出仓库。',
      treeHint: '把分组或技能拖到另一个节点的上部可在其前面插入，拖到中间可设为子节点，拖到下部可在其后面插入（横条表示插入位置）；拖到顶部“根级”区域可移到顶层。',
      newGroup: '新建分组',
      newSubgroup: '添加子分组',
      renameGroup: '重命名',
      deleteGroup: '删除分组',
      resetTree: '恢复默认分组',
      resetTreeConfirm: '要恢复默认的分类和父子分组吗？',
      rootDrop: '拖到这里移到顶层',
      groupNamePrompt: '分组名称',
      groupNameDefault: '分组',
      groupNameDialogDesc: '给这个分组起个名称。',
      confirmAction: '确认',
      deleteGroupConfirm: '删除这个分组？它的子分组和技能会移到上一级。',
      treeSaved: '分组已保存',
      treeReset: '已恢复默认分组',
      dropInvalid: '这个移动会形成非法或循环的层级。',
      emptyGroup: '空分组',
      expandGroup: '展开分组',
      collapseGroup: '折叠分组',
    }

    const CSS = `
.skm-page { display:flex; flex-direction:column; width:100%; height:100%; min-height:0; overflow:hidden; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); font-size:14px; line-height:1.5; }
.skm-header { flex:none; padding:28px clamp(24px,4vw,48px) 16px; border-bottom:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); }
.skm-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; }
.skm-title { margin:0; font-size:22px; font-weight:650; letter-spacing:-0.01em; }
.skm-subtitle { margin:6px 0 0; color:var(--dsw-alias-label-secondary); font-size:13px; }
.skm-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:18px; }
.skm-body { flex:1; min-height:0; overflow:auto; padding:18px clamp(24px,4vw,48px) 48px; }
.skm-content { max-width:1120px; margin:0 auto; display:flex; flex-direction:column; gap:16px; }
.skm-card { border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); padding:16px; }
.skm-card-title { margin:0 0 10px; font-size:15px; font-weight:600; }
.skm-row { display:flex; align-items:flex-start; gap:10px; padding:9px 0; border-top:1px solid var(--dsw-alias-border-l1); }
.skm-row:first-of-type { border-top:0; }
.skm-row-main { flex:1; min-width:0; }
.skm-row-title { display:flex; flex-wrap:wrap; align-items:center; gap:6px; font-weight:600; }
.skm-desc { margin:2px 0 0; color:var(--dsw-alias-label-secondary); font-size:12px; }
.skm-badge { display:inline-flex; align-items:center; padding:1px 7px; border-radius:999px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); font-size:11px; font-weight:500; white-space:nowrap; }
.skm-badge-readonly { opacity:.75; }
.skm-button { height:32px; padding:0 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; cursor:pointer; white-space:nowrap; }
.skm-button:hover:not(:disabled) { background:var(--dsw-alias-bg-hover); }
.skm-button:disabled { opacity:.5; cursor:default; }
.skm-button-danger { color:var(--dsw-alias-state-error-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1)); }
.skm-button:focus-visible, .skm-input:focus-visible, .skm-select:focus-visible, .skm-checkbox:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.skm-input, .skm-select { height:32px; box-sizing:border-box; padding:0 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; }
.skm-input { width:100%; }
.skm-field { display:flex; flex-direction:column; gap:5px; margin-bottom:12px; }
.skm-field label { font-size:12px; color:var(--dsw-alias-label-secondary); }
.skm-inline { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.skm-check-row { display:flex; align-items:flex-start; gap:8px; padding:7px 0; }
.skm-check-row input { margin-top:4px; }
.skm-modal-overlay { position:fixed; inset:0; z-index:10000; display:flex; align-items:center; justify-content:center; padding:24px; background:rgba(0,0,0,.42); }
.skm-modal-overlay-top { z-index:10001; }
.skm-modal { width:min(720px,100%); max-height:min(86vh,860px); display:flex; flex-direction:column; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-overlay); backdrop-filter:blur(18px); color:var(--dsw-alias-label-primary); font-size:14px; line-height:1.5; box-shadow:0 16px 48px rgba(0,0,0,.28); }
.skm-modal-head { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 18px 8px; }
.skm-modal-head h2 { margin:0; font-size:17px; }
.skm-modal-desc { margin:0; padding:0 18px 10px; color:var(--dsw-alias-label-secondary); font-size:13px; }
.skm-modal-body { padding:4px 18px 14px; overflow:auto; min-height:0; }
.skm-modal-foot { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:8px; padding:12px 18px 16px; border-top:1px solid var(--dsw-alias-border-l1); }
.skm-icon-button { width:28px; height:28px; border:0; border-radius:7px; background:transparent; color:var(--dsw-alias-label-secondary); font-size:20px; line-height:1; cursor:pointer; }
.skm-icon-button:hover { background:var(--dsw-alias-bg-hover); }
.skm-banner { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 10px 8px 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); font-size:13px; }
.skm-banner-error { border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1)); background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.skm-banner-success { border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, var(--dsw-alias-border-l1)); background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.skm-empty { padding:18px 0; color:var(--dsw-alias-label-secondary); font-size:13px; }
.skm-radio-row { display:flex; align-items:center; gap:8px; padding:6px 0; }
.skm-hint { color:var(--dsw-alias-label-secondary); font-size:12px; }
.skm-pill { display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); font:inherit; font-size:11px; cursor:pointer; }
.skm-pill:hover { background:var(--dsw-alias-bg-hover); color:var(--dsw-alias-label-primary); }
.skm-scroll { max-height:300px; overflow:auto; padding-right:4px; }
.skm-workspace-meta { color:var(--dsw-alias-label-secondary); font-size:12px; }
.skm-count { color:var(--dsw-alias-label-secondary); font-size:12px; }
.skm-tree { display:flex; flex-direction:column; gap:2px; }
.skm-tree-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:4px 0 8px; }
.skm-tree-toolbar .skm-hint { flex:1 1 200px; }
.skm-tree-node { min-width:0; }
.skm-tree-row { position:relative; display:flex; align-items:flex-start; gap:6px; padding:4px 6px; border-radius:6px; border:1px solid transparent; }
.skm-tree-row:hover { background:var(--dsw-alias-bg-hover); }
.skm-tree-row.drag-over { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-bg-hover); }
.skm-tree-row.drop-before::before,
.skm-tree-row.drop-after::after { content:''; position:absolute; left:2px; right:2px; height:3px; border-radius:999px; background:var(--dsw-alias-brand-primary); pointer-events:none; z-index:2; }
.skm-tree-row.drop-before::before { top:-2px; }
.skm-tree-row.drop-after::after { bottom:-2px; }
.skm-tree-group-row { background:var(--dsw-alias-bg-base); border-color:var(--dsw-alias-border-l1); font-weight:600; margin-top:6px; }
.skm-tree-children { margin-left:18px; padding-left:10px; border-left:1px solid var(--dsw-alias-border-l1); }
.skm-drag-handle { flex:none; width:18px; height:20px; display:inline-flex; align-items:center; justify-content:center; color:var(--dsw-alias-label-secondary); cursor:grab; user-select:none; }
.skm-drag-handle:active { cursor:grabbing; }
.skm-tree-main { flex:1; min-width:0; }
.skm-tree-actions { display:flex; flex-wrap:wrap; gap:4px; flex:none; }
.skm-mini-button { height:24px; padding:0 7px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); font:inherit; font-size:11px; cursor:pointer; }
.skm-mini-button:hover:not(:disabled) { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-hover); }
.skm-mini-button:disabled { opacity:.45; cursor:default; }
.skm-tree-root-drop { margin-top:10px; padding:8px; border:1px dashed var(--dsw-alias-border-l1); border-radius:8px; color:var(--dsw-alias-label-secondary); font-size:12px; text-align:center; }
.skm-tree-root-drop.drag-over { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-hover); }
.skm-tree-empty { padding:6px 0 6px 18px; color:var(--dsw-alias-label-secondary); font-size:12px; }
.skm-dir-crumbs { display:flex; flex-wrap:wrap; align-items:center; gap:4px; margin-bottom:10px; }
.skm-dir-crumb { height:26px; padding:0 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; cursor:pointer; }
.skm-dir-crumb:hover { background:var(--dsw-alias-bg-hover); }
.skm-dir-current { margin:0 0 8px; color:var(--dsw-alias-label-secondary); font-size:12px; word-break:break-all; }
.skm-dir-list { max-height:360px; overflow:auto; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; }
.skm-dir-entry { display:flex; width:100%; align-items:center; gap:8px; padding:8px 10px; border:0; border-top:1px solid var(--dsw-alias-border-l1); background:transparent; color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; text-align:left; cursor:pointer; }
.skm-dir-entry:first-child { border-top:0; }
.skm-dir-entry:hover { background:var(--dsw-alias-bg-hover); }
`

    async function api(path, options = {}) {
      const response = await fetch(`${ROUTE}${path}`, {
        method: options.method ?? 'GET',
        headers: options.body === undefined ? undefined : { 'content-type': 'application/json' },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      })
      let payload = null
      try { payload = await response.json() } catch { /* ignore */ }
      if (!response.ok) throw new Error(payload && typeof payload.error === 'string' ? payload.error : `HTTP ${response.status}`)
      return payload
    }

    function Modal({ title, description, onClose, children, footer, top }) {
      useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            onClose()
          }
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
      }, [onClose])
      return ReactDOM.createPortal(
        h('div', {
          className: `skm-modal-overlay ${top ? 'skm-modal-overlay-top' : ''}`,
          onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
        }, h('div', { className: 'skm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
          h('div', { className: 'skm-modal-head' },
            h('h2', null, title),
            h('button', { type: 'button', className: 'skm-icon-button', 'aria-label': 'Close', onClick: onClose }, '×')),
          description ? h('p', { className: 'skm-modal-desc' }, description) : null,
          h('div', { className: 'skm-modal-body' }, children),
          footer ? h('div', { className: 'skm-modal-foot' }, footer) : null)),
        document.body,
      )
    }

    function DirectoryBrowser({ t, uiWorkspace, initialPath, onClose, onPick }) {
      const [path, setPath] = useState(typeof initialPath === 'string' && initialPath.trim() !== '' ? initialPath.trim() : undefined)
      const [listing, setListing] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [reloadTick, setReloadTick] = useState(0)

      useEffect(() => {
        if (typeof uiWorkspace?.listDirectory !== 'function') {
          setError(t('directoryPickerUnavailable'))
          setLoading(false)
          setListing(null)
          return undefined
        }
        let active = true
        const controller = new AbortController()
        setLoading(true)
        setError(null)
        uiWorkspace.listDirectory(path, controller.signal).then((next) => {
          if (!active) return
          setListing(next)
        }).catch((reason) => {
          if (!active) return
          setListing(null)
          setError(reason?.rpcError?.message ?? reason?.message ?? String(reason))
        }).finally(() => {
          if (active) setLoading(false)
        })
        return () => {
          active = false
          controller.abort()
        }
      }, [path, reloadTick, t, uiWorkspace])

      const entries = (listing?.entries ?? []).filter(entry => entry.hidden !== true)
      const footer = h(React.Fragment, null,
        h('button', { type: 'button', className: 'skm-button', onClick: () => { setPath(undefined); setReloadTick(value => value + 1) } }, t('directoryPickerHome')),
        h('button', { type: 'button', className: 'skm-button', onClick: () => setReloadTick(value => value + 1), disabled: loading }, t('refresh')),
        h('button', { type: 'button', className: 'skm-button', onClick: onClose }, t('cancel')),
        h('button', {
          type: 'button',
          className: 'skm-button',
          disabled: loading || listing === null,
          onClick: () => { if (listing !== null) onPick(listing.path) },
        }, t('chooseCurrent')))

      return h(Modal, {
        title: t('directoryPickerTitle'),
        description: t('directoryPickerDesc'),
        onClose,
        top: true,
        footer,
      },
      error !== null ? h('div', { className: 'skm-banner skm-banner-error', role: 'alert', style: { marginBottom: '10px' } }, error) : null,
      listing !== null ? h('div', { className: 'skm-dir-crumbs' },
        (listing.crumbs ?? []).map(crumb => h('button', {
          key: crumb.path,
          type: 'button',
          className: 'skm-dir-crumb',
          title: crumb.path,
          onClick: () => setPath(crumb.path),
        }, crumb.name))) : null,
      listing !== null ? h('p', { className: 'skm-dir-current' }, listing.path) : null,
      loading
        ? h('div', { className: 'skm-empty', role: 'status' }, t('directoryPickerLoading'))
        : error === null
          ? entries.length === 0
            ? h('div', { className: 'skm-empty' }, t('directoryPickerEmpty'))
            : h('div', { className: 'skm-dir-list' }, entries.map(entry => h('button', {
              key: entry.path,
              type: 'button',
              className: 'skm-dir-entry',
              onClick: () => setPath(entry.path),
            }, `📁 ${entry.name}`)))
          : null)
    }

    function scopeLabel(t, scope) {
      if (scope === 'workspace') return t('scopeWorkspace')
      if (scope === 'project') return t('scopeProject')
      return t('scopeGlobal')
    }

    function categoryLabel(t, category) {
      if (category === 'managed') return t('categoryManaged')
      if (category === 'builtin') return t('categoryBuiltin')
      if (category === 'plugin') return t('categoryPlugin')
      if (category === 'user') return t('categoryUser')
      if (category === 'project') return t('categoryProject')
      return t('categoryExternal')
    }

    function categoryForSkill(skill) {
      if (typeof skill.category === 'string' && skill.category !== '') return skill.category
      if (skill.managed) return 'managed'
      if (skill.source === 'project-dsh' || skill.source === 'project-agents') return 'project'
      if (skill.source === 'custom') return 'builtin'
      if (skill.source === 'user-dsh' || skill.source === 'user-agents') return 'user'
      if (skill.source === 'bundled') return skill.provider === 'runtime' ? 'builtin' : 'plugin'
      return 'external'
    }

    const GROUP_PREFIX = 'group:'
    const SKILL_PREFIX = 'skill:'
    const CATEGORY_GROUP_PREFIX = 'group:cat:'

    function categoryGroupId(category) {
      return `${CATEGORY_GROUP_PREFIX}${category}`
    }

    function groupDisplayName(t, group) {
      if (typeof group.name === 'string' && group.name.trim() !== '') return group.name
      const category = group.defaultCategory
        ?? (typeof group.id === 'string' && group.id.startsWith(CATEGORY_GROUP_PREFIX) ? group.id.slice(CATEGORY_GROUP_PREFIX.length) : undefined)
      if (category !== undefined) return categoryLabel(t, category)
      return t('groupNameDefault')
    }

    function defaultTreeFor(skills) {
      const order = ['builtin', 'user', 'plugin', 'project', 'managed', 'external']
      const present = new Set(skills.map(skill => categoryForSkill(skill)))
      const groups = order
        .filter(category => present.has(category))
        .map(category => ({
          id: categoryGroupId(category),
          name: '',
          parentId: null,
          defaultCategory: category,
        }))
      const placements = {}
      for (const skill of skills) placements[skill.name] = categoryGroupId(categoryForSkill(skill))
      return { custom: false, groups, placements }
    }

    function materializeTree(rawTree, skills) {
      const source = rawTree && rawTree.custom === true
        ? rawTree
        : defaultTreeFor(skills)
      const groups = (source.groups ?? []).map(group => ({ ...group }))
      const placements = { ...(source.placements ?? {}) }
      const groupsById = new Map(groups.map(group => [group.id, group]))
      const skillNames = new Set(skills.map(skill => skill.name))
      for (const skill of skills) {
        const parent = placements[skill.name]
        const parentValid = parent === null
          || parent === undefined
          || (typeof parent === 'string' && parent.startsWith(GROUP_PREFIX) && groupsById.has(parent))
          || (typeof parent === 'string' && parent.startsWith(SKILL_PREFIX) && skillNames.has(parent.slice(SKILL_PREFIX.length)))
        if (!parentValid) {
          const categoryGroup = groupsById.get(categoryGroupId(categoryForSkill(skill)))
          placements[skill.name] = categoryGroup === undefined ? null : categoryGroup.id
        }
      }
      for (const group of groups) {
        if (group.parentId === null || group.parentId === undefined) {
          group.parentId = null
          continue
        }
        if (typeof group.parentId !== 'string' || !group.parentId.startsWith(GROUP_PREFIX)
          || group.parentId === group.id || !groupsById.has(group.parentId)) {
          group.parentId = null
        }
      }
      for (const group of groups) {
        const seen = new Set([group.id])
        let cursor = group.parentId
        while (cursor !== null && cursor !== undefined) {
          if (seen.has(cursor)) {
            group.parentId = null
            break
          }
          seen.add(cursor)
          cursor = groupsById.get(cursor)?.parentId ?? null
        }
      }
      const natural = new Map()
      const addNatural = (parent, nodeId) => {
        const key = parent ?? 'root'
        const list = natural.get(key) ?? []
        list.push(nodeId)
        natural.set(key, list)
      }
      for (const group of groups) addNatural(group.parentId ?? null, group.id)
      for (const skill of skills) addNatural(placements[skill.name] ?? null, `${SKILL_PREFIX}${skill.name}`)
      const providedOrders = source.orders !== null && typeof source.orders === 'object' && !Array.isArray(source.orders)
        ? source.orders
        : {}
      const orders = {}
      for (const [key, naturalIds] of natural) {
        const preferred = Array.isArray(providedOrders[key]) ? providedOrders[key] : []
        const ordered = []
        for (const id of preferred) {
          if (typeof id === 'string' && naturalIds.includes(id) && !ordered.includes(id)) ordered.push(id)
        }
        for (const id of naturalIds) {
          if (!ordered.includes(id)) ordered.push(id)
        }
        orders[key] = ordered
      }
      return { custom: true, groups, placements, orders }
    }

    function treeParentOf(tree, nodeId) {
      if (typeof nodeId !== 'string') return null
      if (nodeId.startsWith(GROUP_PREFIX)) {
        return tree.groups.find(group => group.id === nodeId)?.parentId ?? null
      }
      if (nodeId.startsWith(SKILL_PREFIX)) {
        return tree.placements[nodeId.slice(SKILL_PREFIX.length)] ?? null
      }
      return null
    }

    function defaultCollapsedNodeIds(tree) {
      const ids = new Set()
      for (const [key, children] of Object.entries(tree?.orders ?? {})) {
        if (key !== 'root' && Array.isArray(children) && children.length > 0) ids.add(key)
      }
      return ids
    }

    function invocationBadges(t, invocation) {
      if (!invocation) return []
      const badges = []
      if (!invocation.modelInvocable && !invocation.userInvocable) badges.push(t('disabled'))
      else if (!invocation.modelInvocable) badges.push(t('userOnly'))
      else if (!invocation.userInvocable) badges.push(t('modelOnly'))
      return badges
    }

    function SkillTree({
      t, tree, skills, onSave, onReset, onError,
      checked, onToggle, selectionDisabled, confirmDelete, deleting, onRequestRemove, onRemove,
      editable = true, showDelete = true, toolbarActions = null,
      collapsed: collapsedProp, setCollapsed: setCollapsedProp,
    }) {
      const [dragOver, setDragOver] = useState(null)
      const [dropPos, setDropPos] = useState(null)
      const [dragging, setDragging] = useState(null)
      const [localCollapsed, setLocalCollapsed] = useState(() => defaultCollapsedNodeIds(tree))
      const [nameDialog, setNameDialog] = useState(null)
      const [confirmDialog, setConfirmDialog] = useState(null)
      const collapsed = collapsedProp ?? localCollapsed
      const setCollapsed = setCollapsedProp ?? setLocalCollapsed
      const children = useMemo(() => {
        const nodeFor = new Map()
        for (const group of tree.groups) nodeFor.set(group.id, { id: group.id, kind: 'group', group })
        for (const skill of skills) {
          nodeFor.set(`${SKILL_PREFIX}${skill.name}`, { id: `${SKILL_PREFIX}${skill.name}`, kind: 'skill', skill })
        }
        const map = new Map()
        const placed = new Set()
        for (const [key, ids] of Object.entries(tree.orders ?? {})) {
          if (!Array.isArray(ids)) continue
          const parent = key === 'root' ? null : key
          const list = []
          for (const id of ids) {
            const node = nodeFor.get(id)
            if (node === undefined || placed.has(id)) continue
            list.push(node)
            placed.add(id)
          }
          if (list.length > 0) map.set(parent, list)
        }
        for (const node of nodeFor.values()) {
          if (placed.has(node.id)) continue
          const parent = node.kind === 'group' ? (node.group.parentId ?? null) : (tree.placements[node.skill.name] ?? null)
          const list = map.get(parent) ?? []
          list.push(node)
          map.set(parent, list)
        }
        return map
      }, [tree, skills])

      const save = (groups, placements, orders = tree.orders ?? {}) => {
        void onSave({ groups, placements, orders })
      }

      const checkedSet = useMemo(() => new Set(checked), [checked])

      const selectionFor = (node) => {
        const names = []
        const seen = new Set()
        const visit = (current) => {
          if (seen.has(current.id)) return
          seen.add(current.id)
          if (current.kind === 'skill') names.push(current.skill.name)
          for (const child of children.get(current.id) ?? []) visit(child)
        }
        visit(node)
        const selected = names.filter(name => checkedSet.has(name))
        return {
          names,
          allSelected: names.length > 0 && selected.length === names.length,
          partial: selected.length > 0 && selected.length < names.length,
        }
      }

      const toggleSelection = (selection) => {
        for (const name of selection.names) {
          const selected = checkedSet.has(name)
          if (selection.allSelected) {
            if (selected) onToggle(name)
          } else if (!selected) {
            onToggle(name)
          }
        }
      }

      const selectionCheckbox = (node, label) => {
        const selection = selectionFor(node)
        return h('input', {
          type: 'checkbox',
          className: 'skm-checkbox',
          checked: selection.allSelected,
          disabled: selectionDisabled || selection.names.length === 0,
          'aria-label': label,
          ref: (element) => { if (element !== null) element.indeterminate = selection.partial },
          onClick: (event) => event.stopPropagation(),
          onChange: (event) => {
            event.stopPropagation()
            toggleSelection(selection)
          },
        })
      }

      const toggleCollapsed = (id) => {
        setCollapsed((previous) => {
          const next = new Set(previous)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }

      const openNameDialog = (mode, group, parentId) => {
        setNameDialog(mode === 'rename'
          ? { mode, groupId: group.id, value: groupDisplayName(t, group) }
          : { mode, parentId: parentId ?? null, value: t('groupNameDefault') })
      }

      const submitNameDialog = () => {
        if (nameDialog === null) return
        const trimmed = nameDialog.value.trim() || t('groupNameDefault')
        if (nameDialog.mode === 'rename') {
          save(
            tree.groups.map(item => item.id === nameDialog.groupId ? { ...item, name: trimmed } : item),
            tree.placements,
            tree.orders,
          )
        } else {
          const id = `group:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
          save(
            [...tree.groups, { id, name: trimmed, parentId: nameDialog.parentId }],
            tree.placements,
            tree.orders,
          )
        }
        setNameDialog(null)
      }

      const requestDeleteGroup = (group) => {
        setConfirmDialog({
          kind: 'delete-group',
          groupId: group.id,
          title: t('deleteGroup'),
          description: t('deleteGroupConfirm'),
        })
      }

      const submitConfirmDialog = () => {
        if (confirmDialog === null) return
        if (confirmDialog.kind === 'reset') {
          onReset()
        } else {
          const group = tree.groups.find(item => item.id === confirmDialog.groupId)
          if (group !== undefined) {
            const groups = tree.groups
              .filter(item => item.id !== group.id)
              .map(item => item.parentId === group.id ? { ...item, parentId: group.parentId } : item)
            const placements = { ...tree.placements }
            for (const [name, parentId] of Object.entries(placements)) {
              if (parentId === group.id) placements[name] = group.parentId
            }
            save(groups, placements, tree.orders)
          }
        }
        setConfirmDialog(null)
      }

      const moveNode = (source, target, position) => {
        if (target !== null && source === target) return
        const normalizedPosition = target === null ? 'inside' : position
        const newParent = target === null
          ? null
          : normalizedPosition === 'inside'
            ? target
            : treeParentOf(tree, target)
        if (source.startsWith(GROUP_PREFIX) && newParent !== null && newParent.startsWith(SKILL_PREFIX)) {
          onError(t('dropInvalid'))
          return
        }
        if (newParent !== null) {
          let cursor = newParent
          const seen = new Set()
          while (cursor !== null && !seen.has(cursor)) {
            if (cursor === source) {
              onError(t('dropInvalid'))
              return
            }
            seen.add(cursor)
            cursor = treeParentOf(tree, cursor)
          }
        }
        if (source.startsWith(GROUP_PREFIX)) {
          if (!tree.groups.some(group => group.id === source)) return
        } else if (source.startsWith(SKILL_PREFIX)) {
          const name = source.slice(SKILL_PREFIX.length)
          if (!skills.some(skill => skill.name === name)) return
        } else {
          return
        }
        const oldParent = treeParentOf(tree, source)
        const oldKey = oldParent ?? 'root'
        const newKey = newParent ?? 'root'
        const orders = {}
        for (const [key, ids] of Object.entries(tree.orders ?? {})) {
          if (Array.isArray(ids)) orders[key] = [...ids]
        }
        orders[oldKey] = (orders[oldKey] ?? []).filter(id => id !== source)
        const list = [...(orders[newKey] ?? [])]
        if (target === null || normalizedPosition === 'inside') {
          list.push(source)
        } else {
          const targetIndex = list.indexOf(target)
          if (targetIndex === -1) list.push(source)
          else list.splice(normalizedPosition === 'before' ? targetIndex : targetIndex + 1, 0, source)
        }
        orders[newKey] = list
        if (source.startsWith(GROUP_PREFIX)) {
          save(
            tree.groups.map(group => group.id === source ? { ...group, parentId: newParent } : group),
            tree.placements,
            orders,
          )
        } else {
          save(
            tree.groups,
            { ...tree.placements, [source.slice(SKILL_PREFIX.length)]: newParent },
            orders,
          )
        }
      }

      const dropPositionOf = (event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const ratio = rect.height > 0 ? (event.clientY - rect.top) / rect.height : 0.5
        return ratio < 0.3 ? 'before' : ratio > 0.7 ? 'after' : 'inside'
      }

      const dragSourceOf = (event) => event.dataTransfer.getData('application/x-skm-node')
        || event.dataTransfer.getData('text/plain')
        || dragging

      const dragSourceProps = (nodeId) => ({
        draggable: true,
        onDragStart: (event) => {
          event.stopPropagation()
          event.dataTransfer.setData('application/x-skm-node', nodeId)
          event.dataTransfer.setData('text/plain', nodeId)
          event.dataTransfer.effectAllowed = 'move'
          setDragging(nodeId)
        },
        onDragEnd: () => {
          setDragging(null)
          setDragOver(null)
          setDropPos(null)
        },
      })

      const dropTargetProps = (nodeId) => ({
        onDragOver: (event) => {
          event.preventDefault()
          event.stopPropagation()
          event.dataTransfer.dropEffect = 'move'
          setDragOver(nodeId)
          setDropPos(dropPositionOf(event))
        },
        onDrop: (event) => {
          event.preventDefault()
          event.stopPropagation()
          const position = dropPositionOf(event)
          const source = dragSourceOf(event)
          setDragOver(null)
          setDropPos(null)
          setDragging(null)
          if (source) moveNode(source, nodeId, position)
        },
      })

      const renderNode = (node, seen) => {
        if (seen.has(node.id)) return null
        const nextSeen = new Set(seen)
        nextSeen.add(node.id)
        const dropClass = dragOver === node.id
          ? (dropPos === 'inside' ? 'drag-over' : dropPos === 'before' ? 'drop-before' : dropPos === 'after' ? 'drop-after' : '')
          : ''
        const rowClass = `skm-tree-row ${node.kind === 'group' ? 'skm-tree-group-row' : ''} ${dropClass}`
        if (node.kind === 'group') {
          const group = node.group
          const kids = children.get(group.id) ?? []
          const isCollapsed = collapsed.has(group.id)
          return h('div', { key: node.id, className: 'skm-tree-node' },
            h('div', { className: rowClass, ...(editable ? dropTargetProps(node.id) : {}) },
              selectionCheckbox(node, groupDisplayName(t, group)),
              editable ? h('span', { className: 'skm-drag-handle', title: 'Drag', 'aria-hidden': true, ...dragSourceProps(node.id) }, '⋮⋮') : null,
              h('button', {
                type: 'button',
                className: 'skm-mini-button',
                'aria-label': isCollapsed ? t('expandGroup') : t('collapseGroup'),
                onClick: (event) => { event.stopPropagation(); toggleCollapsed(group.id) },
              }, isCollapsed ? '▸' : '▾'),
              h('div', { className: 'skm-tree-main' },
                h('div', { className: 'skm-row-title' },
                  h('span', null, groupDisplayName(t, group)),
                  h('span', { className: 'skm-badge' }, String(kids.length)))),
              editable ? h('div', { className: 'skm-tree-actions' },
                h('button', {
                  type: 'button',
                  className: 'skm-mini-button',
                  onClick: (event) => { event.stopPropagation(); openNameDialog('subgroup', null, group.id) },
                }, t('newSubgroup')),
                h('button', {
                  type: 'button',
                  className: 'skm-mini-button',
                  onClick: (event) => { event.stopPropagation(); openNameDialog('rename', group) },
                }, t('renameGroup')),
                h('button', {
                  type: 'button',
                  className: 'skm-mini-button',
                  onClick: (event) => { event.stopPropagation(); requestDeleteGroup(group) },
                }, t('deleteGroup'))) : null),
            isCollapsed ? null : h('div', { className: 'skm-tree-children' },
              kids.length === 0
                ? h('div', { className: 'skm-tree-empty' }, t('emptyGroup'))
                : kids.map(child => renderNode(child, nextSeen))))
        }
        const skill = node.skill
        const kids = children.get(node.id) ?? []
        const isCollapsed = collapsed.has(node.id)
        return h('div', { key: node.id, className: 'skm-tree-node' },
          h('div', {
            className: rowClass,
            ...(editable ? dropTargetProps(node.id) : {}),
          },
          selectionCheckbox(node, skill.name),
          editable ? h('span', { className: 'skm-drag-handle', title: 'Drag', 'aria-hidden': true, ...dragSourceProps(node.id) }, '⋮⋮') : null,
          kids.length > 0 ? h('button', {
            type: 'button',
            className: 'skm-mini-button',
            'aria-label': isCollapsed ? t('expandGroup') : t('collapseGroup'),
            onClick: (event) => { event.stopPropagation(); toggleCollapsed(node.id) },
          }, isCollapsed ? '▸' : '▾') : null,
          h('div', { className: 'skm-tree-main' },
            h('div', { className: 'skm-row-title' },
              h('span', null, skill.name),
              h('span', { className: 'skm-badge' }, categoryLabel(t, categoryForSkill(skill))),
              skill.managed ? h('span', { className: 'skm-badge' }, scopeLabel(t, skill.scope)) : null,
              !skill.deletable ? h('span', { className: 'skm-badge skm-badge-readonly' }, t('readOnly')) : null,
              ...invocationBadges(t, skill.invocation).map((label, index) => h('span', { key: index, className: 'skm-badge' }, label))),
            h('p', { className: 'skm-desc' }, skill.description || t('noDescription'))),
          showDelete && skill.deletable ? h('button', {
            type: 'button',
            className: `skm-mini-button ${confirmDelete === skill.name ? 'skm-button-danger' : ''}`,
            disabled: deleting,
            onClick: (event) => {
              event.stopPropagation()
              if (confirmDelete === skill.name) onRemove(skill.name)
              else onRequestRemove(skill.name)
            },
          }, confirmDelete === skill.name ? (deleting ? t('removing') : t('confirmRemove')) : t('remove')) : null),
          kids.length > 0 && !isCollapsed
            ? h('div', { className: 'skm-tree-children' }, kids.map(child => renderNode(child, nextSeen)))
            : null)
      }

      const rootChildren = children.get(null) ?? []
      const rootDropProps = {
        onDragOver: (event) => {
          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'
          setDragOver('__root__')
          setDropPos('inside')
        },
        onDrop: (event) => {
          event.preventDefault()
          const source = dragSourceOf(event)
          setDragOver(null)
          setDropPos(null)
          setDragging(null)
          if (source) moveNode(source, null, 'inside')
        },
      }

      return h(React.Fragment, null,
        editable || toolbarActions !== null ? h('div', { className: 'skm-tree-toolbar' },
          editable ? h('button', {
            type: 'button',
            className: 'skm-button',
            onClick: (event) => { event.stopPropagation(); openNameDialog('new', null, null) },
          }, t('newGroup')) : null,
          editable ? h('button', {
            type: 'button',
            className: 'skm-button',
            onClick: (event) => {
              event.stopPropagation()
              setConfirmDialog({
                kind: 'reset',
                title: t('resetTree'),
                description: t('resetTreeConfirm'),
              })
            },
          }, t('resetTree')) : null,
          toolbarActions) : null,
        h('div', { className: 'skm-tree' },
          editable ? h('div', { className: `skm-tree-row skm-tree-root-drop ${dragOver === '__root__' ? 'drag-over' : ''}`, ...rootDropProps },
            h('span', { className: 'skm-hint' }, t('rootDrop'))) : null,
          ...rootChildren.map(child => renderNode(child, new Set()))),
        nameDialog !== null && h(Modal, {
          title: nameDialog.mode === 'rename'
            ? t('renameGroup')
            : nameDialog.mode === 'subgroup'
              ? t('newSubgroup')
              : t('newGroup'),
          description: t('groupNameDialogDesc'),
          onClose: () => setNameDialog(null),
          footer: h(React.Fragment, null,
            h('button', { type: 'button', className: 'skm-button', onClick: () => setNameDialog(null) }, t('cancel')),
            h('button', { type: 'button', className: 'skm-button', onClick: submitNameDialog }, t('save'))),
        }, h('input', {
          className: 'skm-input',
          value: nameDialog.value,
          autoFocus: true,
          placeholder: t('groupNamePrompt'),
          'aria-label': t('groupNamePrompt'),
          onChange: (event) => setNameDialog(previous => previous === null ? previous : { ...previous, value: event.target.value }),
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              submitNameDialog()
            }
          },
        })),
        confirmDialog !== null && h(Modal, {
          title: confirmDialog.title,
          description: confirmDialog.description,
          onClose: () => setConfirmDialog(null),
          footer: h(React.Fragment, null,
            h('button', { type: 'button', className: 'skm-button', onClick: () => setConfirmDialog(null) }, t('cancel')),
            h('button', { type: 'button', className: 'skm-button skm-button-danger', onClick: submitConfirmDialog }, t('confirmAction'))),
        }))
    }

    function toggleIn(list, name) {
      return list.includes(name) ? list.filter(item => item !== name) : [...list, name]
    }

    function sameSkillSelection(left, right) {
      if (left.length !== right.length) return false
      const selected = new Set(left)
      return right.every(name => selected.has(name))
    }

    function summarizeSelection(t, selection, skills) {
      if (selection === null || selection === undefined) return t('workspaceSummaryAll', { count: skills.length })
      return t('workspaceSummarySelected', { count: selection.skills.length })
    }

    function SkillIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 20
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, style: { display: 'block' } },
        h('path', {
          d: 'M12 3.2 14.4 8l5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3L4.3 8.8 9.6 8 12 3.2Z',
          fill: props.active ? 'currentColor' : 'none',
          fillOpacity: props.active ? 0.14 : 0,
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinejoin: 'round',
        }),
        h('path', { d: 'M8 20.5h8', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }))
    }

    function normalizeMode(mode) {
      return mode === 'selected' ? 'selected' : 'all'
    }

    function useOverview(query, deps) {
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [nonce, setNonce] = useState(0)
      useEffect(() => {
        if (query === null) {
          setData(null)
          setLoading(false)
          setError(null)
          return undefined
        }
        let cancelled = false
        setLoading(true)
        setError(null)
        api(`/overview?${query}`).then((next) => {
          if (!cancelled) setData(next)
        }).catch((reason) => {
          if (!cancelled) setError(reason)
        }).finally(() => {
          if (!cancelled) setLoading(false)
        })
        return () => { cancelled = true }
      }, [query, nonce])
      const reload = useCallback(() => setNonce(value => value + 1), [])
      return { data, loading, error, reload, setData }
    }

    function SkillsPanel(props) {
      const { t, onBack, workspaces, sessions, uiWorkspace, renderFactorySlot } = props
      const [spaces, setSpaces] = useState([])
      const [selectedId, setSelectedId] = useState('')
      const [spaceError, setSpaceError] = useState(null)
      const [notice, setNotice] = useState(null)
      const [dialog, setDialog] = useState(null)
      const [editorMode, setEditorMode] = useState('all')
      const [editorChecked, setEditorChecked] = useState([])
      const [savingSelection, setSavingSelection] = useState(false)
      const [confirmDelete, setConfirmDelete] = useState(null)
      const [deleting, setDeleting] = useState(false)
      const [treeState, setTreeState] = useState(null)
      const [collapsedTree, setCollapsedTree] = useState(null)

      const loadWorkspaces = useCallback(async () => {
        try {
          const payload = await api('/workspaces')
          const list = Array.isArray(payload.workspaces) ? payload.workspaces : []
          setSpaces(list)
          setSelectedId(previous => (previous && list.some(space => space.id === previous)) ? previous : (list[0]?.id ?? ''))
          setSpaceError(null)
        } catch (reason) {
          setSpaceError(reason)
        }
      }, [])

      useEffect(() => { void loadWorkspaces() }, [loadWorkspaces])

      const query = selectedId === '' ? null : `workspaceId=${encodeURIComponent(selectedId)}`
      const overview = useOverview(query)

      useEffect(() => {
        if (!overview.data) return
        const selection = overview.data.workspaceSelection
        if (selection === null) {
          setEditorMode('all')
          setEditorChecked((overview.data.skills ?? []).map(skill => skill.name))
        } else {
          setEditorMode('selected')
          setEditorChecked([...(selection.skills ?? [])])
        }
      }, [overview.data])

      useEffect(() => {
        setTreeState(null)
      }, [overview.data])

      const saveWorkspaceSelection = useCallback(async () => {
        if (!overview.data || selectedId === '' || savingSelection) return
        setSavingSelection(true)
        try {
          const available = (overview.data.skills ?? []).map(skill => skill.name)
          const mode = editorMode === 'all' ? 'all' : 'selected'
          const skills = editorMode === 'all' ? available : editorChecked.filter(name => available.includes(name))
          await api(`/workspaces/${encodeURIComponent(selectedId)}/selection`, { method: 'PUT', body: { mode, skills } })
          setNotice({ kind: 'success', key: 'saved' })
          overview.reload()
          await loadWorkspaces()
        } catch (reason) {
          setNotice({ kind: 'error', message: reason.message })
        } finally {
          setSavingSelection(false)
        }
      }, [overview, editorMode, editorChecked, selectedId, loadWorkspaces, savingSelection])

      const removeSkill = useCallback(async (name) => {
        if (!overview.data) return
        setDeleting(true)
        try {
          const body = { name, workspaceId: overview.data.context.workspaceId, cwd: overview.data.context.cwd }
          await api('/delete', { method: 'POST', body })
          setConfirmDelete(null)
          setNotice({ kind: 'success', key: 'removed' })
          overview.reload()
          await loadWorkspaces()
        } catch (reason) {
          setNotice({ kind: 'error', message: reason.message })
        } finally {
          setDeleting(false)
        }
      }, [overview, loadWorkspaces])

      const skills = overview.data?.skills ?? []
      const treeSource = treeState ?? overview.data?.tree ?? { custom: false, groups: [], placements: {} }
      const effectiveTree = useMemo(() => materializeTree(treeSource, skills), [treeSource, skills])
      const defaultCollapsedTree = useMemo(() => defaultCollapsedNodeIds(effectiveTree), [effectiveTree])
      const collapsedTreeState = collapsedTree ?? defaultCollapsedTree
      const updateCollapsedTree = useCallback((updater) => {
        setCollapsedTree(previous => {
          const current = previous ?? defaultCollapsedTree
          return typeof updater === 'function' ? updater(current) : updater
        })
      }, [defaultCollapsedTree])
      const allNames = skills.map(skill => skill.name)
      const checkedSet = new Set(editorChecked)
      const availableNames = new Set(allNames)
      const savedWorkspaceSelection = overview.data?.workspaceSelection ?? null
      const savedSelectionMode = savedWorkspaceSelection === null ? 'all' : 'selected'
      const savedSelectedNames = (savedWorkspaceSelection?.skills ?? []).filter(name => availableNames.has(name))
      const currentSelectedNames = editorChecked.filter(name => availableNames.has(name))
      const workspaceSelectionDirty = overview.data !== null && (
        editorMode !== savedSelectionMode
        || (editorMode === 'selected' && !sameSkillSelection(currentSelectedNames, savedSelectedNames))
      )
      const library = overview.data?.library ?? []
      const otherLibrary = library.filter(entry => !skills.some(skill => skill.name === entry.name))

      const refreshAll = useCallback(async () => {
        await loadWorkspaces()
        overview.reload()
      }, [loadWorkspaces, overview])

      const saveTree = useCallback(async (next) => {
        try {
          const result = await api('/tree', {
            method: 'PUT',
            body: { groups: next.groups, placements: next.placements, orders: next.orders },
          })
          setTreeState(result.tree)
          setNotice({ kind: 'success', key: 'treeSaved' })
        } catch (reason) {
          setNotice({ kind: 'error', message: reason.message })
        }
      }, [])

      const resetTree = useCallback(async () => {
        try {
          const result = await api('/tree', { method: 'DELETE' })
          setTreeState(result.tree)
          setNotice({ kind: 'success', key: 'treeReset' })
        } catch (reason) {
          setNotice({ kind: 'error', message: reason.message })
        }
      }, [])

      const selectionSaveAction = h(React.Fragment, null,
        h('button', {
          type: 'button',
          className: 'skm-button',
          disabled: savingSelection || overview.loading || !workspaceSelectionDirty,
          onClick: () => { void saveWorkspaceSelection() },
        }, savingSelection ? t('saving') : t('applyToWorkspace')),
        h('span', { className: 'skm-hint' }, t('applyToWorkspaceHint')),
      )

      const workspaceSectionChildren = []
      if (overview.loading) {
        workspaceSectionChildren.push(h('div', { key: 'loading', className: 'skm-empty', role: 'status' }, t('loading')))
      } else if (overview.error) {
        workspaceSectionChildren.push(h('div', { key: 'error', className: 'skm-banner skm-banner-error', role: 'alert' }, t('error', { message: overview.error.message })))
      } else {
        workspaceSectionChildren.push(
          h('label', { key: 'mode-all', className: 'skm-radio-row' },
            h('input', { type: 'radio', name: 'skm-ws-mode', checked: editorMode === 'all', onChange: () => setEditorMode('all') }),
            h('span', null, t('modeAll'))),
          h('label', { key: 'mode-selected', className: 'skm-radio-row' },
            h('input', { type: 'radio', name: 'skm-ws-mode', checked: editorMode === 'selected', onChange: () => {
              setEditorMode('selected')
              setEditorChecked(previous => previous.length > 0 ? previous : allNames)
            } }),
            h('span', null, t('modeSelected'))),
          h('p', { key: 'count', className: 'skm-hint' }, t('loadedCount', {
            allowed: editorMode === 'all' ? skills.length : skills.filter(skill => checkedSet.has(skill.name)).length,
            total: skills.length,
          })),
          skills.length === 0
            ? h(React.Fragment, { key: 'empty-block' },
              h('div', { className: 'skm-tree-toolbar' }, selectionSaveAction),
              h('div', { className: 'skm-empty' }, t('empty')))
            : h(React.Fragment, { key: 'tree-block' },
              h('p', { key: 'tree-hint', className: 'skm-hint' }, t('treeHint')),
              h(SkillTree, {
                key: 'tree',
                t,
                tree: effectiveTree,
                skills,
                checked: editorMode === 'all' ? allNames : editorChecked,
                selectionDisabled: editorMode === 'all',
                onToggle: (name) => setEditorChecked(previous => toggleIn(previous, name)),
                onSave: saveTree,
                onReset: resetTree,
                onError: (message) => setNotice({ kind: 'error', message }),
                confirmDelete,
                deleting,
                onRequestRemove: (name) => setConfirmDelete(name),
                onRemove: (name) => { void removeSkill(name) },
                collapsed: collapsedTreeState,
                setCollapsed: updateCollapsedTree,
                toolbarActions: selectionSaveAction,
              })),
        )
      }
      const workspaceSection = h('section', { className: 'skm-card' },
        h('h2', { className: 'skm-card-title' }, t('workspaceDefaults')),
        ...workspaceSectionChildren)

      let bodyContent
      if (spaces.length === 0) {
        bodyContent = h('div', { className: 'skm-card' },
          h('h2', { className: 'skm-card-title' }, t('noWorkspace')),
          h('p', { className: 'skm-hint' }, t('noWorkspaceHint')))
      } else {
        const otherSection = otherLibrary.length > 0 ? h('section', { key: 'other:library', className: 'skm-card' },
          h('h2', { className: 'skm-card-title' }, t('otherLibrary')),
          ...otherLibrary.map(entry => h('div', { key: entry.name, className: 'skm-row' },
            h('div', { className: 'skm-row-main' },
              h('div', { className: 'skm-row-title' },
                h('span', null, entry.name),
                h('span', { className: 'skm-badge' }, t('managed')),
                h('span', { className: 'skm-badge' }, scopeLabel(t, entry.scope))),
              h('p', { className: 'skm-desc' }, entry.description || t('noDescription'))),
            h('button', {
              type: 'button',
              className: `skm-button ${confirmDelete === entry.name ? 'skm-button-danger' : ''}`,
              disabled: deleting,
              onClick: () => {
                if (confirmDelete === entry.name) void removeSkill(entry.name)
                else setConfirmDelete(entry.name)
              },
            }, confirmDelete === entry.name ? (deleting ? t('removing') : t('confirmRemove')) : t('remove'))))) : null
        bodyContent = [workspaceSection, otherSection].filter(Boolean)
      }

      const contentChildren = [
        spaceError ? h('div', { key: 'space-error', className: 'skm-banner skm-banner-error', role: 'alert' }, t('error', { message: spaceError.message })) : null,
        notice ? h('div', { key: 'notice', className: `skm-banner ${notice.kind === 'error' ? 'skm-banner-error' : 'skm-banner-success'}`, role: notice.kind === 'error' ? 'alert' : 'status' },
          h('span', null, notice.message ?? t(notice.key ?? 'saved')),
          h('button', { type: 'button', className: 'skm-button', onClick: () => setNotice(null) }, t('close'))) : null,
        ...(Array.isArray(bodyContent) ? bodyContent : [bodyContent]),
        dialog === 'install' ? h(InstallDialog, {
          key: 'install-dialog',
          t,
          uiWorkspace,
          spaces,
          defaultWorkspaceId: selectedId,
          onClose: () => setDialog(null),
          onInstalled: async (installed) => {
            setDialog(null)
            setNotice({ kind: 'success', message: t('installedNotice', { names: installed.map(entry => entry.name).join(', ') }) })
            await refreshAll()
          },
        }) : null,
        dialog === 'new-workspace' ? h(NewWorkspaceDialog, {
          key: 'new-workspace-dialog',
          t,
          uiWorkspace,
          renderFactorySlot,
          workspaces,
          onClose: () => setDialog(null),
          onDone: async (workspaceId) => {
            setDialog(null)
            setNotice({ kind: 'success', key: 'saved' })
            await loadWorkspaces()
            setSelectedId(workspaceId)
          },
        }) : null,
        dialog === 'new-session' ? h(NewSessionDialog, {
          key: 'new-session-dialog',
          t,
          sessions,
          uiWorkspace,
          workspace: spaces.find(space => space.id === selectedId),
          onClose: () => setDialog(null),
          onDone: () => {
            setDialog(null)
            setNotice({ kind: 'success', key: 'sessionCreated' })
          },
        }) : null,
      ].filter(Boolean)

      const toolbar = h('div', { className: 'skm-toolbar' },
        h('label', { className: 'skm-inline' },
          h('span', { className: 'skm-workspace-meta' }, t('workspace')),
          h('select', {
            className: 'skm-select',
            value: selectedId,
            'aria-label': t('workspace'),
            onChange: (event) => setSelectedId(event.target.value),
          },
          spaces.length === 0
            ? h('option', { key: 'empty', value: '' }, t('noWorkspace'))
            : spaces.map(space => h('option', { key: space.id, value: space.id }, space.title || space.path || space.id)))),
        h('button', { type: 'button', className: 'skm-button', onClick: () => { void refreshAll() } }, t('refresh')),
        h('button', { type: 'button', className: 'skm-button', onClick: () => setDialog('install') }, t('install')),
        h('button', { type: 'button', className: 'skm-button', onClick: () => setDialog('new-workspace') }, t('newWorkspace')),
        h('button', { type: 'button', className: 'skm-button', onClick: () => setDialog('new-session'), disabled: selectedId === '' }, t('newSession')))

      const header = h('header', { className: 'skm-header' },
        h('div', { className: 'skm-heading' },
          h('div', null,
            h('h1', { className: 'skm-title' }, t('title')),
            h('p', { className: 'skm-subtitle' }, t('subtitle'))),
          typeof onBack === 'function' ? h('button', { type: 'button', className: 'skm-button', onClick: onBack }, `← ${t('back')}`) : null),
        toolbar)

      return h('div', { className: 'skm-page' },
        header,
        h('main', { className: 'skm-body' },
          h('div', { className: 'skm-content' }, ...contentChildren)))
    }

    function InstallDialog({ t, uiWorkspace, spaces, defaultWorkspaceId, onClose, onInstalled }) {
      const [sourceKind, setSourceKind] = useState('local')
      const [path, setPath] = useState('')
      const [gitUrl, setGitUrl] = useState('')
      const [gitRef, setGitRef] = useState('')
      const [gitSubdir, setGitSubdir] = useState('')
      const [scope, setScope] = useState('global')
      const [workspaceId, setWorkspaceId] = useState(defaultWorkspaceId || spaces[0]?.id || '')
      const [projectPath, setProjectPath] = useState(spaces.find(space => space.id === defaultWorkspaceId)?.path || spaces[0]?.path || '')
      const [replace, setReplace] = useState(false)
      const [inspected, setInspected] = useState(null)
      const [busy, setBusy] = useState(null)
      const [error, setError] = useState(null)
      const [browseOpen, setBrowseOpen] = useState(false)

      const sourceBody = useCallback(() => (sourceKind === 'git'
        ? {
            gitUrl: gitUrl.trim(),
            ...(gitRef.trim() === '' ? {} : { gitRef: gitRef.trim() }),
            ...(gitSubdir.trim() === '' ? {} : { gitSubdir: gitSubdir.trim() }),
          }
        : { path: path.trim() }), [sourceKind, path, gitUrl, gitRef, gitSubdir])

      const sourceMissing = sourceKind === 'git' ? gitUrl.trim() === '' : path.trim() === ''

      const chooseDirectory = useCallback(() => {
        setBrowseOpen(true)
      }, [])

      const inspect = useCallback(async () => {
        if (sourceMissing) { setError(t(sourceKind === 'git' ? 'gitUrl' : 'sourcePath')); return }
        setBusy('inspect')
        setError(null)
        try {
          setInspected(await api('/inspect', { method: 'POST', body: sourceBody() }))
        } catch (reason) {
          setError(reason.message)
          setInspected(null)
        } finally {
          setBusy(null)
        }
      }, [sourceBody, sourceKind, sourceMissing, t])

      const install = useCallback(async () => {
        if (sourceMissing) { setError(t(sourceKind === 'git' ? 'gitUrl' : 'sourcePath')); return }
        setBusy('install')
        setError(null)
        try {
          const body = {
            ...sourceBody(),
            scope,
            replace,
            ...(scope === 'workspace' ? { workspaceId } : {}),
            ...(scope === 'project' ? { projectPath: projectPath.trim(), ...(workspaceId === '' ? {} : { workspaceId }) } : {}),
          }
          const result = await api('/install', { method: 'POST', body })
          await onInstalled(result.installed)
        } catch (reason) {
          setError(reason.message)
        } finally {
          setBusy(null)
        }
      }, [sourceBody, sourceKind, sourceMissing, scope, replace, workspaceId, projectPath, onInstalled, t])

      return h(Modal, {
        title: t('installTitle'),
        description: t('installDesc'),
        onClose,
        footer: h(React.Fragment, null,
          h('button', { type: 'button', className: 'skm-button', onClick: onClose }, t('cancel')),
          h('button', { type: 'button', className: 'skm-button', disabled: busy !== null, onClick: () => { void inspect() } }, busy === 'inspect' ? t('inspecting') : t('inspect')),
          h('button', { type: 'button', className: 'skm-button', disabled: busy !== null, onClick: () => { void install() } }, busy === 'install' ? t('installing') : t('installAction'))),
      },
      error ? h('div', { className: 'skm-banner skm-banner-error', role: 'alert', style: { marginBottom: '12px' } }, error) : null,
      h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-install-source-kind' }, t('sourceType')),
        h('select', {
          id: 'skm-install-source-kind',
          className: 'skm-select',
          value: sourceKind,
          onChange: (event) => { setSourceKind(event.target.value); setInspected(null) },
        },
        h('option', { value: 'local' }, t('sourceLocal')),
        h('option', { value: 'git' }, t('sourceGit')))),
      sourceKind === 'local' && h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-install-path' }, t('sourcePath')),
        h('div', { className: 'skm-inline' },
          h('input', {
            id: 'skm-install-path',
            className: 'skm-input',
            style: { flex: 1, minWidth: '220px' },
            value: path,
            placeholder: '/path/to/skill-or-collection',
            onChange: (event) => { setPath(event.target.value); setInspected(null) },
          }),
          typeof uiWorkspace?.listDirectory === 'function' && h('button', { type: 'button', className: 'skm-button', onClick: chooseDirectory }, t('browse')))),
      sourceKind === 'git' && h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-install-git-url' }, t('gitUrl')),
        h('input', {
          id: 'skm-install-git-url',
          className: 'skm-input',
          value: gitUrl,
          placeholder: t('gitUrlPlaceholder'),
          onChange: (event) => { setGitUrl(event.target.value); setInspected(null) },
        }),
        h('label', { htmlFor: 'skm-install-git-ref' }, t('gitRef')),
        h('input', {
          id: 'skm-install-git-ref',
          className: 'skm-input',
          value: gitRef,
          placeholder: t('gitRefPlaceholder'),
          onChange: (event) => { setGitRef(event.target.value); setInspected(null) },
        }),
        h('label', { htmlFor: 'skm-install-git-subdir' }, t('gitSubdir')),
        h('input', {
          id: 'skm-install-git-subdir',
          className: 'skm-input',
          value: gitSubdir,
          placeholder: t('gitSubdirPlaceholder'),
          onChange: (event) => { setGitSubdir(event.target.value); setInspected(null) },
        }),
        h('p', { className: 'skm-hint', style: { margin: '4px 0 0' } }, t('sourceGitHint'))),
      h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-install-scope' }, t('scope')),
        h('select', {
          id: 'skm-install-scope',
          className: 'skm-select',
          value: scope,
          onChange: (event) => setScope(event.target.value),
        },
        h('option', { value: 'global' }, `${t('scopeGlobal')} — ${t('scopeGlobalHint')}`),
        h('option', { value: 'workspace' }, `${t('scopeWorkspace')} — ${t('scopeWorkspaceHint')}`),
        h('option', { value: 'project' }, `${t('scopeProject')} — ${t('scopeProjectHint')}`))),
      (scope === 'workspace' || scope === 'project') && h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-install-workspace' }, t('workspace')),
        h('select', {
          id: 'skm-install-workspace',
          className: 'skm-select',
          value: workspaceId,
          onChange: (event) => {
            const next = event.target.value
            setWorkspaceId(next)
            if (scope === 'project') {
              const space = spaces.find(item => item.id === next)
              if (space?.path) setProjectPath(space.path)
            }
          },
        },
        h('option', { value: '' }, t('selectWorkspace')),
        spaces.map(space => h('option', { key: space.id, value: space.id }, space.title || space.path || space.id)))),
      scope === 'project' && h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-install-project' }, t('projectPath')),
        h('input', {
          id: 'skm-install-project',
          className: 'skm-input',
          value: projectPath,
          onChange: (event) => setProjectPath(event.target.value),
        })),
      h('label', { className: 'skm-check-row' },
        h('input', { type: 'checkbox', className: 'skm-checkbox', checked: replace, onChange: (event) => setReplace(event.target.checked) }),
        h('span', null, t('replace'))),
      inspected ? h('div', { className: 'skm-field' },
        h('div', { className: 'skm-hint' }, t('foundSkills', { count: inspected.skills.length })),
        inspected.skills.map(skill => h('div', { key: skill.name, className: 'skm-row' },
          h('div', { className: 'skm-row-main' },
            h('div', { className: 'skm-row-title' }, h('span', null, skill.name), ...invocationBadges(t, skill.invocation).map((label, index) => h('span', { key: index, className: 'skm-badge' }, label))),
            h('p', { className: 'skm-desc' }, skill.description || t('noDescription')))))) : null,
      browseOpen && h(DirectoryBrowser, {
        t,
        uiWorkspace,
        initialPath: path,
        onClose: () => setBrowseOpen(false),
        onPick: (picked) => {
          setPath(picked)
          setInspected(null)
          if (scope === 'project') setProjectPath(picked)
          setBrowseOpen(false)
        },
      }))
    }

    function NewWorkspaceDialog({ t, uiWorkspace, workspaces, renderFactorySlot, onClose, onDone }) {
      const [step, setStep] = useState('pick')
      const [path, setPath] = useState('')
      const [skills, setSkills] = useState([])
      const [checked, setChecked] = useState([])
      const [loadingSkills, setLoadingSkills] = useState(false)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      const [treeData, setTreeData] = useState(null)

      const loadSkills = useCallback(async (targetPath) => {
        const trimmed = targetPath.trim()
        if (trimmed === '') { setError(t('workspacePath')); return }
        setLoadingSkills(true)
        setError(null)
        try {
          const data = await api(`/overview?cwd=${encodeURIComponent(trimmed)}`)
          setSkills(data.skills ?? [])
          setTreeData(data.tree ?? { custom: false, groups: [], placements: {} })
          setChecked((data.skills ?? []).map(skill => skill.name))
        } catch (reason) {
          setError(reason.message)
          setSkills([])
        } finally {
          setLoadingSkills(false)
        }
      }, [t])

      const effectiveTree = useMemo(
        () => materializeTree(treeData ?? { custom: false, groups: [], placements: {} }, skills),
        [treeData, skills],
      )

      const listDirectory = useCallback(
        (targetPath, signal) => uiWorkspace.listDirectory(targetPath, signal),
        [uiWorkspace],
      )

      const createDirectory = useMemo(
        () => typeof uiWorkspace?.createDirectory === 'function'
          ? (parent, name) => uiWorkspace.createDirectory(parent, name)
          : undefined,
        [uiWorkspace],
      )

      const create = useCallback(async () => {
        if (path.trim() === '') { setError(t('workspacePath')); return }
        setBusy(true)
        setError(null)
        try {
          const view = await workspaces.create({ path: path.trim() })
          const allSelected = skills.length > 0 && skills.every(skill => checked.includes(skill.name))
          if (skills.length > 0 && !allSelected) {
            await api(`/workspaces/${encodeURIComponent(view.workspaceId)}/selection`, {
              method: 'PUT',
              body: { mode: 'selected', skills: checked },
            })
          }
          if (typeof uiWorkspace.openWorkspace === 'function') {
            await uiWorkspace.openWorkspace(view.workspaceId)
          }
          await onDone(view.workspaceId)
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : String(reason))
        } finally {
          setBusy(false)
        }
      }, [path, skills, checked, workspaces, uiWorkspace, onDone, t])

      if (step === 'pick') {
        return renderFactorySlot('directory.browser.dialog', {
          open: true,
          busy: false,
          listDirectory,
          ...(createDirectory === undefined ? {} : { createDirectory }),
          onOpen: (picked) => {
            setPath(picked)
            setStep('skills')
            void loadSkills(picked)
          },
          onClose,
        })
      }

      return h(Modal, {
        title: t('newWorkspaceTitle'),
        description: t('newWorkspaceDesc'),
        onClose,
        footer: h(React.Fragment, null,
          h('button', { type: 'button', className: 'skm-button', onClick: onClose }, t('cancel')),
          h('button', { type: 'button', className: 'skm-button', disabled: busy || loadingSkills, onClick: () => { void create() } }, busy ? t('creating') : t('create'))),
      },
      error ? h('div', { className: 'skm-banner skm-banner-error', role: 'alert', style: { marginBottom: '12px' } }, error) : null,
      h('div', { className: 'skm-field' },
        h('label', { htmlFor: 'skm-new-workspace-path' }, t('workspacePath')),
        h('div', { className: 'skm-inline' },
          h('input', {
            id: 'skm-new-workspace-path',
            className: 'skm-input',
            style: { flex: 1, minWidth: '220px' },
            value: path,
            readOnly: true,
          }),
          h('button', { type: 'button', className: 'skm-button', disabled: busy || loadingSkills, onClick: () => setStep('pick') }, t('changeFolder')))),
      h('div', { className: 'skm-field' },
        h('label', null, t('workspaceSkills')),
        loadingSkills
          ? h('div', { className: 'skm-empty', role: 'status' }, t('loading'))
          : skills.length === 0
            ? h('div', { className: 'skm-empty' }, t('empty'))
            : h(SkillTree, {
              t,
              tree: effectiveTree,
              skills,
              checked,
              onToggle: (name) => setChecked(previous => toggleIn(previous, name)),
              editable: false,
              showDelete: false,
            })),
      )
    }

    function NewSessionDialog({ t, sessions, uiWorkspace, workspace, onClose, onDone }) {
      const [skills, setSkills] = useState([])
      const [workspaceSelection, setWorkspaceSelection] = useState(null)
      const [treeData, setTreeData] = useState(null)
      const [mode, setMode] = useState('inherit')
      const [checked, setChecked] = useState([])
      const [loading, setLoading] = useState(true)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)

      useEffect(() => {
        let cancelled = false
        if (!workspace) { setLoading(false); return undefined }
        setLoading(true)
        api(`/overview?workspaceId=${encodeURIComponent(workspace.id)}`).then((data) => {
          if (cancelled) return
          setSkills(data.skills ?? [])
          setWorkspaceSelection(data.workspaceSelection)
          setTreeData(data.tree ?? { custom: false, groups: [], placements: {} })
          setChecked(data.workspaceSelection?.mode === 'selected' ? [...data.workspaceSelection.skills] : (data.skills ?? []).map(skill => skill.name))
        }).catch((reason) => {
          if (!cancelled) setError(reason.message)
        }).finally(() => {
          if (!cancelled) setLoading(false)
        })
        return () => { cancelled = true }
      }, [workspace])

      const effectiveTree = useMemo(
        () => materializeTree(treeData ?? { custom: false, groups: [], placements: {} }, skills),
        [treeData, skills],
      )

      const create = useCallback(async () => {
        if (!workspace || loading) return
        setBusy(true)
        setError(null)
        try {
          const sessionId = await sessions.create({ workspaceId: workspace.id })
          if (mode !== 'inherit') {
            const effectiveMode = mode === 'selected'
              ? { mode: 'selected', skills: checked }
              : { mode: 'all', skills: [] }
            await api(`/sessions/${encodeURIComponent(sessionId)}/selection`, { method: 'PUT', body: effectiveMode })
          }
          if (typeof uiWorkspace.openSession === 'function') uiWorkspace.openSession(sessionId)
          await onDone(sessionId)
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : String(reason))
        } finally {
          setBusy(false)
        }
      }, [workspace, loading, mode, checked, sessions, uiWorkspace, onDone])

      return h(Modal, {
        title: t('newSessionTitle'),
        description: t('newSessionDesc'),
        onClose,
        footer: h(React.Fragment, null,
          h('button', { type: 'button', className: 'skm-button', onClick: onClose }, t('cancel')),
          h('button', { type: 'button', className: 'skm-button', disabled: busy || loading || !workspace, onClick: () => { void create() } }, busy ? t('creating') : t('create'))),
      },
      error ? h('div', { className: 'skm-banner skm-banner-error', role: 'alert', style: { marginBottom: '12px' } }, error) : null,
      loading ? h('div', { className: 'skm-empty' }, t('loading')) : h(React.Fragment, null,
        h('label', { className: 'skm-radio-row' },
          h('input', {
            type: 'radio',
            name: 'skm-session-mode',
            checked: mode === 'inherit',
            onChange: () => {
              setMode('inherit')
              setChecked(workspaceSelection?.mode === 'selected'
                ? [...workspaceSelection.skills]
                : skills.map(skill => skill.name))
            },
          }),
          h('span', null, t('sessionModeInherit'))),
        h('p', { className: 'skm-hint', style: { marginLeft: '24px' } }, t('inheritSummary', { summary: summarizeSelection(t, workspaceSelection, skills) })),
        h('label', { className: 'skm-radio-row' },
          h('input', {
            type: 'radio',
            name: 'skm-session-mode',
            checked: mode === 'all',
            onChange: () => {
              setMode('all')
              setChecked(skills.map(skill => skill.name))
            },
          }),
          h('span', null, t('sessionModeAll'))),
        h('label', { className: 'skm-radio-row' },
          h('input', { type: 'radio', name: 'skm-session-mode', checked: mode === 'selected', onChange: () => {
            setMode('selected')
            setChecked(previous => previous.length > 0 ? previous : skills.map(skill => skill.name))
          } }),
          h('span', null, t('sessionModeSelected'))),
        h('div', { style: { marginTop: '8px' } }, h(SkillTree, {
          t,
          tree: effectiveTree,
          skills,
          checked,
          selectionDisabled: mode !== 'selected',
          onToggle: (name) => setChecked(previous => toggleIn(previous, name)),
          editable: false,
          showDelete: false,
        }))))
    }

    function SkillPill({ sessionId, t }) {
      const [data, setData] = useState(null)
      const [error, setError] = useState(null)
      const [open, setOpen] = useState(false)
      const [mode, setMode] = useState('inherit')
      const [checked, setChecked] = useState([])
      const [busy, setBusy] = useState(false)
      const [dialogError, setDialogError] = useState(null)
      const [nonce, setNonce] = useState(0)

      useEffect(() => {
        let cancelled = false
        setError(null)
        api(`/overview?sessionId=${encodeURIComponent(sessionId)}`).then((next) => {
          if (!cancelled) setData(next)
        }).catch((reason) => {
          if (!cancelled) setError(reason)
        })
        return () => { cancelled = true }
      }, [sessionId, nonce])

      const openDialog = useCallback(() => {
        if (!data) return
        const override = data.sessionSelection
        if (override === null) {
          setMode('inherit')
          const effective = data.effectiveSelection
          setChecked(effective?.mode === 'selected' ? [...effective.skills] : (data.skills ?? []).map(skill => skill.name))
        } else if (override.mode === 'all') {
          setMode('all')
          setChecked((data.skills ?? []).map(skill => skill.name))
        } else {
          setMode('selected')
          setChecked([...(override.skills ?? [])])
        }
        setDialogError(null)
        setOpen(true)
        setNonce(value => value + 1)
      }, [data])

      const save = useCallback(async () => {
        if (!data) return
        setBusy(true)
        setDialogError(null)
        try {
          const body = mode === 'inherit'
            ? { mode: 'inherit' }
            : mode === 'all'
              ? { mode: 'all', skills: [] }
              : { mode: 'selected', skills: checked }
          await api(`/sessions/${encodeURIComponent(sessionId)}/selection`, { method: 'PUT', body })
          setOpen(false)
          setNonce(value => value + 1)
        } catch (reason) {
          setDialogError(reason.message)
        } finally {
          setBusy(false)
        }
      }, [data, mode, checked, sessionId])

      const skills = data?.skills ?? []
      const pillTree = useMemo(
        () => materializeTree(data?.tree ?? { custom: false, groups: [], placements: {} }, skills),
        [data, skills],
      )
      const effective = data?.effectiveSelection
      const allowed = effective === undefined || effective === null
        ? 0
        : (effective.mode === 'all' ? skills.length : skills.filter(skill => effective.skills.includes(skill.name)).length)

      return h(React.Fragment, null,
        h('button', {
          type: 'button',
          className: 'skm-pill',
          title: t('pillTitle'),
          onClick: openDialog,
          disabled: !data,
        }, `${t('pill')} ${allowed}/${skills.length}`),
        open && data && h(Modal, {
          title: t('sessionSettingsTitle'),
          description: t('sessionSettingsDesc'),
          onClose: () => setOpen(false),
          footer: h(React.Fragment, null,
            h('button', { type: 'button', className: 'skm-button', onClick: () => setOpen(false) }, t('cancel')),
            h('button', { type: 'button', className: 'skm-button', disabled: busy, onClick: () => { void save() } }, busy ? t('saving') : t('save'))),
        },
        dialogError ? h('div', { className: 'skm-banner skm-banner-error', role: 'alert', style: { marginBottom: '12px' } }, dialogError) : null,
        error ? h('div', { className: 'skm-banner skm-banner-error', role: 'alert', style: { marginBottom: '12px' } }, t('error', { message: error.message })) : null,
        h('label', { className: 'skm-radio-row' },
          h('input', {
            type: 'radio',
            name: 'skm-session-pill-mode',
            checked: mode === 'inherit',
            onChange: () => {
              setMode('inherit')
              setChecked(data.workspaceSelection?.mode === 'selected'
                ? [...data.workspaceSelection.skills]
                : skills.map(skill => skill.name))
            },
          }),
          h('span', null, t('sessionModeInherit'))),
        h('p', { className: 'skm-hint', style: { marginLeft: '24px' } }, t('inheritHelp')),
        h('p', { className: 'skm-hint', style: { marginLeft: '24px' } }, t('inheritSummary', { summary: summarizeSelection(t, data.workspaceSelection, skills) })),
        h('label', { className: 'skm-radio-row' },
          h('input', {
            type: 'radio',
            name: 'skm-session-pill-mode',
            checked: mode === 'all',
            onChange: () => {
              setMode('all')
              setChecked(skills.map(skill => skill.name))
            },
          }),
          h('span', null, t('sessionModeAll'))),
        h('label', { className: 'skm-radio-row' },
          h('input', { type: 'radio', name: 'skm-session-pill-mode', checked: mode === 'selected', onChange: () => {
            setMode('selected')
            setChecked(previous => previous.length > 0 ? previous : skills.map(skill => skill.name))
          } }),
          h('span', null, t('sessionModeSelected'))),
        h('div', { style: { marginTop: '8px' } }, h(SkillTree, {
          t,
          tree: pillTree,
          skills,
          checked,
          selectionDisabled: mode !== 'selected',
          onToggle: (name) => setChecked(previous => toggleIn(previous, name)),
          editable: false,
          showDelete: false,
        }))))
    }

    return {
      inject: ['slots', 'locale', 'layout', 'workspaces', 'sessions', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH }), 'skill-manager: dictionaries')
        const t = ctx.locale.bind(NS)
        const style = document.createElement('style')
        style.setAttribute('data-skill-manager', '')
        style.textContent = CSS
        document.head.appendChild(style)
        ctx.effect(() => () => style.remove(), 'skill-manager: styles')

        if (ctx.layout && ctx.layout.panelInfo && typeof ctx.layout.panelInfo.getSnapshot === 'function') {
          ctx.effect(() => () => {
            try {
              const current = ctx.layout.panelInfo.getSnapshot()
              if (current && current.activePanelId === PANEL_ID) ctx.layout.selectPanel(null)
            } catch { /* layout may already be disposing */ }
          }, 'skill-manager: leave panel on unload')
        }

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            onBack: () => ctx.layout.selectPanel(null),
            workspaces: ctx.workspaces,
            sessions: ctx.sessions,
            uiWorkspace: ctx.uiWorkspace,
          }),
        }, SkillsPanel))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 16,
          locale: NS,
          label: () => t('panel'),
        }, SkillIcon))

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'skill-injection',
          order: 50,
          locale: NS,
        }, SkillPill))
      },
    }
  },
})
