# DSH Skill Manager

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin (`dsh-plugin`) for installing, grouping, selecting, and managing skills at runtime.

English | [简体中文](README.zh.md)

## Screenshots

### Skills manager

![Skills manager](docs/screenshots/skills-page-en.png)

### Install from a local directory or Git URL

![Install skill](docs/screenshots/install-git-en.png)

### Choose injected skills for a session

![Session skill selection](docs/screenshots/session-skills-en.png)

## Features

- Install skills from a local directory or a Git URL (optional branch/tag/commit and repository subdirectory).
- Install scope: global, workspace, or project.
- View skills at runtime and remove managed or file-backed user skills; built-in and plugin-provided skills stay read-only.
- Choose which skills are injected into each workspace and each session.
- Organize skills in a drag-and-drop tree: create and rename groups; drag onto a node's upper area to insert before it, middle to nest inside it, or lower area to insert after it (a horizontal bar marks the insertion point); collapse nodes; restore the default tag-based grouping.
- Left sidebar entry `技能skill` and a composer control showing `技能 N/M` for the current session.

## Install

From DSH Web: open **Plugins → Add plugin** and enter the npm package name:

```text
@kakoyo/dsh-skill-manager
```

Or from the CLI:

```bash
dsh plugin --profile web add @kakoyo/dsh-skill-manager
```

Make sure **Skill manager** is enabled in **Plugins**, then refresh the browser page. Installing from npm lets DSH check for newer versions in the Plugins page.

The GitHub source is also supported, but its updates are manual:

```text
github:whyitsy/dsh-skill-manager
```

Local development:

```bash
git clone https://github.com/whyitsy/dsh-skill-manager.git
dsh plugin --profile web add link:./dsh-skill-manager
```

## Requirements

- DeepSeek Harness `^0.4.1-alpha.1`
- `git` on the Host when installing from Git URLs

## License

MIT
