---
title: "Overview of current supply chain security regarding open-source packages"
date: "2026-12-18"
category: "SECURITY"
readTime: "15 min"
summary: "Modern open-source code scanners are far from perfect, and despite its importance they get much less attention in cybersecurity than they could."
---

Supply chain attacks is a serious attack vector for so many projects. By planting malicious code in packages developers use to ship their applications, attackers have no need to attack developers directly, and may target multiple projects at the same time. When attack succeeds, it may affect developers of the project and end users which use that project. Supply chain touches several areas of software engineering, but in this post, we are mostly talking about open-source packages in repositories like PyPI and npm.

Detection at its core, is malicious code recognition. It is very complex, because at its minimum, it is sometimes nearly impossible to distinguish malicious and vulnerable code, as it can be used maliciously but intention may be benign. That doesn't always relates to open-source packages though, this problem is highly applicable to PHP code, where difference between vulnerability and backdoor becomes even smaller, as the PHP code usually runs a service accessible to the whole Internet 24/7. Powershell scripts is also a form of open-source code, which is scanned by Windows AMSI. Detectors usually are available to the attackers as well as the end users, so the attackers can change the malicious payload until it fully evades antivirus solutions, which is one of disadvantages of mass available scanners.

There are quite a few open-source scanners to detect whether a repository contains malicious code, and the techniques for detection is even more. Some detectors even make predictions based on the metadata, which might catch a number of low-effort malware, but my argument is that we should aim to detect malicious code rather than rely on platform-specific artifacts, which may be easily manipulated by threat actors.

Most effective approach of automatic malware detection at the moment employs large language models. It is also very expensive and impractical, at least at the moment, because of the resources required to run it. PyPI and npm receive large amount of packages and their updates daily, and it is too costly to run LLM to check them all individually. It might work for individual developer, but it still depends on available resource and amount of dependencies being used.

Most detectors, however, employ classical machine learning or heurstics. They can do it using static (raw code analysis) and dynamic (observing subject's behavior at runtime) analysis. Dynamic analysis is also costly but also time-consuming. So the fastest and cheapest appraoch is, generally speaking, heuristics or classical ML in static analysis.
