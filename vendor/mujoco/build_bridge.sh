#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
arch="$(uname -m)"
case "$arch" in x86_64|aarch64) ;; *) echo "Unsupported processor: $arch" >&2; exit 1;; esac
lib="linux-$arch"
test -r "$lib/libmujoco.so.3.10.0"
cc -std=c11 -O2 -Wall -Wextra -Werror -fPIC -shared -Iinclude grasp_bridge.c \
   -L"$lib" -Wl,--no-undefined -Wl,-rpath,'$ORIGIN' -Wl,-z,relro,-z,now \
   -l:libmujoco.so.3.10.0 -lm -o "$lib/grasp_bridge.so.tmp"
mv -- "$lib/grasp_bridge.so.tmp" "$lib/grasp_bridge.so"
