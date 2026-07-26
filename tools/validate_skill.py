#!/usr/bin/env python3

import json
import pathlib
import re
import sys


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    if len(sys.argv) != 2:
        fail("usage: validate_skill.py <skill-directory>")

    skill_dir = pathlib.Path(sys.argv[1]).resolve()
    skill_file = skill_dir / "SKILL.md"
    agent_file = skill_dir / "agents" / "openai.yaml"

    if not skill_file.is_file():
        fail("SKILL.md is missing")
    if not agent_file.is_file():
        fail("agents/openai.yaml is missing")

    content = skill_file.read_text(encoding="utf-8")
    match = re.match(r"^---\n(.*?)\n---\n", content, re.DOTALL)
    if not match:
        fail("SKILL.md must start with YAML frontmatter")

    frontmatter = match.group(1).splitlines()
    keys = []
    values = {}
    for line in frontmatter:
        key_match = re.match(r"^([a-z_]+):\s*(.+)$", line)
        if not key_match:
            fail(f"unsupported frontmatter line: {line}")
        key, value = key_match.groups()
        keys.append(key)
        values[key] = value.strip()

    if keys != ["name", "description"]:
        fail("frontmatter must contain only name and description, in that order")
    name = values["name"]
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        fail("skill name must use lowercase letters, digits, and single hyphens")
    if skill_dir.name != name:
        fail("skill directory name must match frontmatter name")
    if len(values["description"]) < 80:
        fail("description is too short to provide reliable triggering context")
    if "[TODO" in content or "TODO:" in content:
        fail("SKILL.md still contains TODO markers")
    if len(content.splitlines()) > 500:
        fail("SKILL.md exceeds 500 lines")

    agent_content = agent_file.read_text(encoding="utf-8")
    if f"${name}" not in agent_content:
        fail("agents/openai.yaml default_prompt must mention the Skill by name")

    template_dir = skill_dir / "assets" / "project-templates"
    for filename in ["project.json", "state.json", "decisions.json", "overrides.json"]:
        path = template_dir / filename
        if not path.is_file():
            fail(f"missing template {filename}")
        json.loads(path.read_text(encoding="utf-8"))

    required_references = {
        "research-policy.md",
        "data-schema.md",
        "visual-selection.md",
        "prototype-qa.md",
        "figma-sync.md",
        "publishing.md",
    }
    actual_references = {path.name for path in (skill_dir / "references").glob("*.md")}
    missing_references = sorted(required_references - actual_references)
    if missing_references:
        fail(f"missing references: {', '.join(missing_references)}")

    print(
        json.dumps(
            {
                "ok": True,
                "name": name,
                "skill_lines": len(content.splitlines()),
                "references": len(actual_references),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
