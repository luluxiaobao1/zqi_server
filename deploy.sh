#!/bin/bash
set -e

# 清理旧缓存与产物
rm -rf .next out node_modules/.cache

# 关闭 Turbopack 构建，避免路径识别问题
NEXT_TURBOPACK=0 npx next build

# 禁止 GitHub Jekyll 解析，防止文件被处理
touch out/.nojekyll

# 部署到 gh-pages 分支
npx gh-pages -d out -b gh-pages --dotfiles

echo "✅ 构建+部署完成"