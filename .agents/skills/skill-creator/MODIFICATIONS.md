# Modifications

This is a modified copy of `skills/skill-creator` from
[anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/skill-creator),
by Anthropic. It is **not** the original author's release.

Changes made for the internal Skills Hub catalog and security hardening:

- `SKILL.md` includes catalog frontmatter metadata: author, upstream source, version `1.0.0`, and category `workflow`.
- `eval-viewer/generate_review.py` retains its loopback-only binding and now rejects requests with a Host other than `127.0.0.1:<bound port>` or `localhost:<bound port>`. Feedback writes additionally require the matching HTTP Origin and a cryptographically random per-run token.
- The server embeds that token in the served page; both feedback POST flows in `eval-viewer/viewer.html` send it in the `X-Viewer-Token` header. This prevents unrelated web pages from silently overwriting feedback.
- Removed `_kill_port` and its process-termination imports. A bind failure now reports a clear error and asks for another port without terminating any existing process. The displayed URL uses the actual bound port, including with `--port 0`.

This notice records changes to the Apache-2.0-licensed copy, including the changed Python and HTML files, as required by section 4(b).
