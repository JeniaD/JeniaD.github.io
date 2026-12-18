---
title: "Why small adversarial perturbations transfer across architectures"
date: "2026-09-04"
category: "AI"
readTime: "8 min"
summary: "Non-robust features and gradient alignment across vision models."
---

When you first run a PGD attack on a ResNet and watch the exact same imperceptible noise fool a Vision Transformer trained independently, it feels like a bug in the evaluation script. It is not.

Models trained on the same dataset distribution converge on **non-robust features**—high-frequency statistical shortcuts that are genuinely predictive on clean benchmarks but completely invisible to human perception.
