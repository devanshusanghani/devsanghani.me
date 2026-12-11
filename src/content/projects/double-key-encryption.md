---
title: Double Key Encryption for regulated data
summary: A .NET Double Key Encryption service plus Purview DLP policies protecting ITAR and EAR data under NIST SP 800-171.
role: Information Security Analyst, AirBoss of America
year: 2023
tags: [.NET, Azure, NIST 800-171, DLP]
order: 4
---

Some data is too sensitive to trust to a single cloud key. I architected and deployed a Double Key
Encryption (DKE) solution in .NET so that protected content needs a key the company holds as well as
Microsoft's, alongside data classification and DLP policies that raised compliance by 40%. Azure WAF
rules and geo-blocking hardened the surrounding cloud environment.
