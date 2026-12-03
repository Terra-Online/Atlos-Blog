---
title: Disclaimer
description: Disclaimer and assumption-of-risk notice for Open Endfield Map.
---

**Before using advanced features provided by Open Endfield Map ("we," "the project," "OEM," or "us"), including live location synchronization and third-party account authorization, read and understand this notice carefully. Clicking to authorize, accessing a connection, or continuing to use the service means that you acknowledge and understand the potential risks and agree to bear the consequences of using the service and third-party interfaces.**

---

## Project status and intellectual property

- This is an unofficial, non-commercial, open-source community project.
- All images, text, icons, audio, base maps, and unpacked game data related to Arknights: Endfield are used only to represent corresponding game elements and improve user experience. Their copyright and intellectual-property rights belong entirely to **[Shanghai Hypergryph Network Technology Co., Ltd.](https://www.hypergryph.com/)** and/or its affiliates, including game-service providers and rightsholders such as [Gryphline](https://www.gryphline.com/en-us/home).
- The project does not intend to infringe official rights. Users must not publicly redistribute official resources referenced by this website without authorization.

## Third-party authorization and account-control risks

* **Independent assumption of risk**: The project's frontend, backend, and routine operation may depend on third-party services, including OAuth identity providers. When you use official game-account binding features such as live location synchronization, you must understand that calls involving third-party game interfaces inherently may be blocked or assessed by the official security systems.
* **Account restrictions**: If use of the project's interface proxy or location synchronization triggers abnormal-login detection or anti-cheat systems, any resulting risk controls, warnings, freezes, feature restrictions, or permanent bans on the game account are solely your responsibility. The project, development team, and contributors assume no joint, legal, or financial liability for your game-account assets.
* **Credential handling and custody**: Necessary game authorization tokens are stored server-side with AES-GCM encryption to maintain character binding and refresh authorization until you unbind. Decrypted results may be cached briefly in server memory. The project does not store your OEM account password or verification code in plaintext. You are responsible for losses caused by your disclosure of a password, verification code, session token, or game authorization credential. For technical details, see the [Cookie and Local Storage Policy](./cookie), [API Terms of Use](./api-terms), and [Privacy Policy](./privacy).

## Data provided as-is and game decisions

* **As-is service**: The project and service are provided "as is" and "as available." The development team makes no express or implied warranties, including warranties of merchantability, fitness for a particular purpose, non-infringement, or service stability.
* **Limits on data accuracy**: We try to keep data accurate and current, but game releases, emergency hotfixes, and limits in unpacked data mean that map points, descriptions, routes, and information may not be completely accurate, complete, or timely.
* **Your responsibility for decisions**: Map points, point images, and comments may contain errors, omissions, or outdated information. Verify them against the game. The project and development team are not responsible for game decisions or losses caused by reliance on incorrect content.

## Community Heatmap coverage

The public Community Heatmap and time-window viewer are available while signed out and with contribution disabled. The coordinates refer exclusively to fictional in-game locations. The heatmap uses no real-world location or GPS data.

* The heatmap reflects only players actively using official live position sync with contribution enabled, so coverage depends on who uses the feature.
* For a supported cell and a processed UTC hour, a blank cell means fewer than **5 distinct authenticated accounts** contributed. That can include activity below the threshold. All zoom levels, time presets, daily totals and intensity bars, and custom time windows use only hourly counts that met the threshold.
* Hourly counts appear only after the UTC hour closes and aggregation finishes. The latest published counts show activity from completed hours.

For contribution controls and how observations are processed, see the [Privacy Policy](./privacy).

## Exceptional events and service interruption

* **Interruption and shutdown**: We do not guarantee that the service will be uninterrupted, secure, or error-free. The development team may modify, suspend, or permanently discontinue some or all services without prior notice because of maintenance, cloud-provider disruption, CDN failure, or lack of project funding.
* **Maximum limitation of liability**: To the maximum extent permitted by applicable law, the project and development team are not liable for direct, indirect, incidental, special, punitive, or consequential damages, including data loss, distress, or financial loss, arising from:
  1. Use of or inability to use any project service, including account-system failures;
  2. Unauthorized access to, alteration of, or destruction of cloud or local data;
  3. Third-party links or services, including identity providers;
  4. Data disclosure or loss caused by force majeure, malicious attack, or failure of a third-party service such as a cloud or CDN provider.

----

## Changes and contact

We may update this notice as the project and applicable law evolve. Material changes will be announced prominently on the website or through an associated email address. Continuing to use interactive or synchronization services after an update is published constitutes acceptance of the revised notice.

For questions about this notice or the [Terms of Use](./tos), contact:

* **Support**: [support@opendfieldmap.org](mailto:support@opendfieldmap.org)
* **Discord community**: [Join Endfield Surveying Institute](https://discord.gg/BFMAKZSUG7)
* **Source code**: [Atlos on GitHub](https://github.com/Terra-Online/Atlos)
