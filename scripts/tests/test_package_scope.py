from scripts.package_release import collect


def test_local_workspace_files_are_excluded_from_delivery(tmp_path):
    delivery = {
        "README.md",
        "LICENSE",
        "start.sh",
        "config/connections.example.json",
        "config/hardware/piper.example.json",
        "frontend/dist/index.html",
        "projects/.gitkeep",
    }
    local = {
        ".aws/credentials",
        ".runtime/ai/config.json",
        "config/can/80-robot-can-piper.rules",
        "config/connections.json",
        "config/hardware/piper.json",
        "frontend/.env.local",
        "projects/local.piper.json",
        "reports/session.log",
        "archive/docs/本机交接.md",
        "交接.md",
        "piper_sdk.py",
        "notes.txt",
    }
    for name in delivery | local:
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("fixture")

    assert {p.as_posix() for p in collect(tmp_path)} == delivery
