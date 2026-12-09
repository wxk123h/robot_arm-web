"""Verify the single official Piper SDK wheel in an unpacked release (stdlib only)."""
from hashlib import sha256
import json
from pathlib import Path


def verified_wheel(root):
    receipt = json.loads((root/'vendor/piper-sdk-wheel.json').read_text(encoding='utf-8'))
    wheels = sorted(p for p in (root/'vendor/wheels').glob('*.whl')
                    if p.name.split('-',1)[0].lower().replace('_','-') == 'piper-sdk')
    if len(wheels)!=1 or wheels[0].name!=receipt['filename']:
        raise ValueError(f"离线包应只含 {receipt['filename']}，实际找到 {[p.name for p in wheels]}。")
    wheel = wheels[0]
    if sha256(wheel.read_bytes()).hexdigest()!=receipt['sha256']:
        raise ValueError(f'{wheel.name} 与官方 PyPI SHA-256 不符。')
    return wheel


if __name__=='__main__':
    try:
        print(verified_wheel(Path(__file__).resolve().parents[1]))
    except (OSError, ValueError) as exc:
        raise SystemExit(str(exc)) from exc
