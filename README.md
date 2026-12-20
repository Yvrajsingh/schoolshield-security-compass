# Schoolshield Security Compass

NETGUARDIAN | COMPLETE INTERFACE DEVELOPMENT PROMPT



PROJECT IDENTITY



Product Name: NetGuardian



Tagline: Detect. Analyse. Protect.



Product Category: AI-Assisted Cybersecurity Assessment and Reporting Platform



Primary Purpose:



NetGuardian is a modular cybersecurity assessment platform designed to help authorised school IT administrators understand and evaluate the security posture of their digital infrastructure.



The platform will eventually support website, LAN, WLAN, router, switch, access point and server security assessments.



The immediate objective is to develop a complete, polished, interactive exhibition prototype.



IMPORTANT:

Build the complete frontend interface and functional demonstration workflows. Do not implement real network scanning in this phase.



---



1. TECHNOLOGY STACK



Use:



- React

- TypeScript

- Tailwind CSS

- Modern reusable UI components

- Lucide icons

- Recharts for charts

- Supabase-ready architecture

- React Router for navigation



Keep the application modular, maintainable and scalable.



Do not expose Supabase secret keys or backend credentials in frontend code.



---



2. VISUAL DESIGN AND BRAND IDENTITY



Create a premium cybersecurity command-centre interface.



Design inspiration:



- Enterprise cybersecurity platforms.

- Modern SOC dashboards.

- Network monitoring interfaces.

- Professional security assessment software.



Colour palette:



- Main background: #080D19

- Secondary background: #101827

- Card background: #141F32

- Primary accent: #00C8FF

- Secondary accent: #5865F2

- Success: #22C55E

- Warning: #F59E0B

- Critical: #EF4444

- Main text: #F8FAFC

- Secondary text: #94A3B8



Design requirements:



- Premium dark theme.

- Subtle cyan and blue gradients.

- Glass-like panels used sparingly.

- Thin borders.

- Rounded cards.

- Consistent spacing.

- Professional typography.

- Smooth micro-animations.

- Interactive hover states.

- Clear visual hierarchy.

- Responsive layouts.



Avoid excessive glow, unnecessary animations and clutter.



The application must look professional on desktop, laptop and mobile.



---



3. APPLICATION LAYOUT



Create a persistent sidebar navigation.



Sidebar:



1. Overview

2. Website Security

3. LAN Security

4. WLAN Security

5. Infrastructure Security

6. Server Security

7. Findings

8. Reports

9. Assessment History

10. Settings



Sidebar requirements:



- NetGuardian logo at the top.

- Active navigation highlighting.

- Relevant Lucide icons.

- Collapsible sidebar.

- Responsive mobile navigation.



Top navigation bar:



- Current page title.

- Global search interface.

- Notification icon.

- User profile menu.

- Simulation mode indicator.

- System status indicator.



---



4. OVERVIEW DASHBOARD



Create an impressive cybersecurity overview dashboard.



Header:



Welcome to NetGuardian.



Subtitle:

Your centralised school infrastructure security assessment workspace.



Include metric cards:



- Total Assets

- Assessments Completed

- Total Findings

- Critical Findings

- High Findings

- Resolved Findings



Use realistic fictional demonstration data.



Clearly mark all demonstration statistics as SIMULATED DATA.



Add the following dashboard sections:



A. Security Overview



Display a visual summary of findings by severity.



B. Assessment Activity



Create a line chart showing demonstration assessment activity over time.



C. Module Overview



Display five interactive cards:



- Website Security

- LAN Security

- WLAN Security

- Infrastructure Security

- Server Security



Each card must display:



- Module icon.

- Short description.

- Assessment status.

- Number of sample findings.

- View Module button.



D. Recent Findings



Display the latest fictional findings with severity indicators.



E. Recent Activity



Display recent simulated assessment events.



F. Assessment Status



Show module statuses:



- Not Started

- Completed

- In Progress

- Requires Review



---



5. WEBSITE SECURITY MODULE



Create a dedicated Website Security assessment page.



Description:

Evaluate publicly observable website security configurations.



Assessment categories:



- HTTPS availability.

- HTTP-to-HTTPS redirection.

- TLS certificate validity.

- TLS certificate expiration.

- HTTP security headers.

- DNS configuration observations.

- DNSSEC observations.

- Public technology information.



Interface components:



- Website URL input.

- Scope and authorisation notice.

- Assessment overview cards.

- Assessment category list.

- Sample findings.

- Remediation recommendations.

- Assessment history.



Add a Start Simulation button.



It must only load fictional sample results and must never perform real scans.



---



6. LAN SECURITY MODULE



Create a LAN Security assessment interface.



Assessment categories:



- Approved device inventory.

- Device identification.

- Service exposure observations.

- Software update observations.

- Network segmentation review.

- Unnecessary service observations.



Interface components:



- Approved asset inventory.

- Device summary.

- Assessment status.

- Findings table.

- Recommendations.

- Simulation button.



Use fictional devices and clearly labelled demonstration information.



---



7. WLAN SECURITY MODULE



Create a Wireless LAN Security assessment interface.



Assessment categories:



- Wireless encryption configuration.

- Staff and student network separation.

- Guest network isolation.

- Access-point firmware status.

- Wireless access policies.

- Configuration review.



Include:



- Wireless network inventory.

- Access-point summary.

- Configuration review cards.

- Sample findings.

- Recommendations.

- Simulation button.



Do not implement wireless interception, credential capture or wireless attack functionality.



---



8. INFRASTRUCTURE SECURITY MODULE



Create an infrastructure assessment page covering:



A. Routers



- Device inventory.

- Firmware status.

- Management access policy.

- Remote management configuration.

- Network segmentation observations.



B. Switches



- Manufacturer and model.

- Managed or unmanaged classification.

- Firmware status.

- VLAN configuration review.

- Port security configuration review.

- Unused port configuration observations.



C. Access Points



- Firmware status.

- Management access.

- Wireless security configuration.

- Network separation.



Include separate sections for routers, switches and access points.



Provide fictional inventory records and configuration review examples.



---



9. SERVER SECURITY MODULE



Create a server security assessment interface.



Assessment categories:



- Operating system information.

- Patch and update status.

- Running services.

- Known vulnerability observations.

- Firewall configuration.

- Unnecessary service exposure.

- Security configuration review.



Include:



- Server inventory.

- Operating system summary.

- Update status.

- Assessment results.

- Recommendations.

- Simulation button.



---



10. FINDINGS MANAGEMENT



Create a professional findings management centre.



Table columns:



- Finding ID

- Finding Title

- Module

- Severity

- Status

- Date Identified

- Verification Status

- Actions



Severity levels:



- Critical

- High

- Medium

- Low

- Informational



Finding statuses:



- Open

- In Progress

- Resolved

- Accepted Risk



Verification statuses:



- Confirmed

- Requires Verification

- False Positive



Features:



- Search findings.

- Filter by severity.

- Filter by module.

- Filter by status.

- Sort findings.

- Open finding details.

- Update finding status.

- View remediation recommendations.



Finding details should contain:



- Description.

- Evidence.

- Potential impact.

- Affected asset.

- Remediation.

- Verification status.



Do not invent real evidence. Clearly label sample findings.



---



11. REPORTING CENTRE



Create a dedicated professional reporting dashboard.



Support six report categories:



1. Website Security Report.

2. LAN Security Report.

3. WLAN Security Report.

4. Infrastructure Security Report.

5. Server Security Report.

6. Combined School Security Assessment Report.



Each report should eventually contain:



- Cover page.

- Assessment date.

- Assessment scope.

- Executive summary.

- Methodology.

- Assessment results.

- Findings.

- Severity classification.

- Evidence.

- Potential impact.

- Recommended remediation.

- Limitations.

- Conclusion.



For the prototype, implement functional PDF generation using fictional demonstration data.



Provide:



- Generate Report button.

- Preview Report button.

- Download PDF button.

- Report history.



Never represent fictional findings as actual school vulnerabilities.



---



12. ASSESSMENT HISTORY



Create an assessment history page.



Display:



- Assessment ID.

- Module.

- Assessment date.

- Assessment type.

- Status.

- Findings count.

- Report availability.



Include search, filters and assessment detail views.



Use fictional demonstration records.



---



13. SETTINGS



Create a settings page with sections:



A. General Settings



- Project name.

- Organisation name.

- Application preferences.



B. Account Settings



- User profile.

- Display name.

- Email display.



C. Security Settings



- Role information.

- Access permissions overview.

- Session information.



D. Integration Settings



- Supabase connection status.

- Assessment backend connection status.

- Tool integration status.



Show all integrations as Not Connected until they are genuinely configured and verified.



E. About NetGuardian



- Version: 1.0 Prototype.

- Tagline.

- Project description.



---



14. SIMULATION ENGINE



Create a centralised simulation system.



Requirements:



- Each of the five modules must have its own sample assessment dataset.

- Simulation buttons must work.

- Simulated results should appear in the corresponding module.

- Sample findings should appear in Findings.

- Assessment events should appear in Assessment History.

- Dashboard statistics should update based on simulated results.

- Report generation should use the simulated results.

- All sample data must be visibly labelled DEMONSTRATION DATA.



Do not randomly generate misleading security claims.



Use controlled sample datasets with realistic but fictional information.



Provide a Reset Demo Data option.



---



15. SUPABASE INTEGRATION READINESS



Prepare the application for future Supabase integration.



Planned database entities:



- profiles

- assets

- assessment_sessions

- assessment_results

- findings

- reports

- approved_scopes

- audit_logs



Plan role-based access:



Admin:

Full application administration.



IT Staff:

Manage authorised assessments and findings.



Viewer:

Read-only access to reports and assessment summaries.



Prepare a clean data-access layer so simulated data can later be replaced with Supabase data without rewriting the entire interface.



Do not pretend Supabase is connected.



---



16. FUTURE KALI LINUX INTEGRATION READINESS



NetGuardian will eventually use a separate administrator-controlled assessment backend running in an approved environment such as Kali Linux.



Potential future integrations:



- Nmap

- Greenbone/OpenVAS

- Lynis

- Wireshark

- SSL Labs

- SecurityHeaders

- DNSViz

- WhatWeb



For now:



- Create an integration status section.

- Display tools as Not Connected.

- Prepare a clean interface for future backend integration.

- Do not execute terminal commands.

- Do not expose a shell through the browser.

- Do not provide unrestricted command execution.

- Do not implement real network scanning.



All future assessment execution must use authenticated, scope-restricted, audited backend services.



---



17. USER EXPERIENCE



Make every visible button meaningful.



Implement:



- Functional navigation.

- Working filters.

- Working search.

- Interactive charts.

- Functional simulation buttons.

- Working status updates.

- Functional report generation for demo data.

- Loading states.

- Empty states.

- Error messages.

- Confirmation dialogs.

- Toast notifications.



Avoid decorative buttons that do nothing.



---



18. QUALITY ASSURANCE



Before completing development:



- Check every route.

- Check every navigation link.

- Test every simulation button.

- Test findings search and filtering.

- Test status updates.

- Test report generation.

- Test mobile responsiveness.

- Check browser console errors.

- Check for broken layouts.

- Check for inaccessible controls.

- Ensure simulated data is consistently labelled.



Do not remove existing working features.



Preserve the existing NetGuardian project identity and useful components.



---



FINAL OBJECTIVE



Deliver a complete, polished and interactive NetGuardian exhibition prototype.



The application should look and behave like a professional cybersecurity assessment platform.



Prioritise functional workflows over decorative elements.



Build in manageable stages, inspect the existing project before modifying it, and report any incomplete functionality honestly.



The finished interface must communicate the core philosophy:



DETECT. ANALYSE. PROTECT.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://schoolshield-security-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/98c5053f-8aa6-4f4a-9beb-38666c57a1e4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
