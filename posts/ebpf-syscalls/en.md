---
title: "Tracing process trees in eBPF without drowning in noise"
date: "2026-11-18"
category: "SECURITY"
readTime: "6 min"
summary: "Filtering benign syscall lineage in kernel space before crossing the ring buffer."
---

Most naive eBPF security monitors hook `sys_enter_execve`, stream every event to user space, and immediately burn CPU parsing routine shell scripts. The kernel already knows enough context to discard 95% of benign activity before anything crosses the ring buffer.

## Keeping state in kernel space

By maintaining a small per-PID lineage map in kernel space and only emitting records when an unprivileged binary spawns an interactive interpreter or alters namespace boundaries, latency stays flat even under heavy build workloads.

```c
SEC("tracepoint/syscalls/sys_enter_execve")
int handle_execve(struct trace_event_raw_sys_enter *ctx) {
    u64 pid_tgid = bpf_get_current_pid_tgid();
    u32 pid = pid_tgid >> 32;
    /* filter benign lineage in-kernel before ringbuf_submit */
    return 0;
}
```

To include a photo or diagram in any post, just drop the image inside this same folder (e.g. `diagram.png`) and write `![Diagram caption](diagram.png)` on its own line.
