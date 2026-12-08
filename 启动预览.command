#!/bin/zsh
cd "${0:A:h}/out" || exit 1
print '有迹 · 本地框架预览：http://127.0.0.1:3100'
print '保持此窗口打开；按 Control+C 停止。'
python3 -m http.server 3100 --bind 127.0.0.1
