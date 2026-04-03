#!/usr/bin / env node;

import { Command } from "commander";
import React from 'react'
import  App  from './ui/app.jsx'
import { render } from 'ink'
import { loadConfig } from './config.js'
const program = new Command();

program
.name("agent-cli")
.description("这是一个智能体的终端命令行工具")
.version("0.0.1")
.option("-h, --help", "显示帮助信息")
.option("-m, --model <model>", "指定模型")
.option('-r, --resume', 'Resume last session')
.option('--session <id>', 'Resume a specific session by ID')
.action((options) => {
  const config = loadConfig({ model: options.model })
  render(React.createElement(App, {
    config,
    resumeSessionId: options.resume ? 'latest' : (options.session ?? null),
  }))
});


program.parse(process.argv);