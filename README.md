# Cloud Security Evidence Lab

Check whether each expected system supplied fresh evidence during a review window.

A reviewer receives three records for three systems. One system appears twice, another sent an old record and the third never reported. Counting files would hide both gaps.

## Run locally

Use Node.js 22 or later. No packages, accounts or network access are required.

```sh
node example.mjs
node --test
```

The example returns **GAP**. The report identifies one current system, one stale system and one missing system. No raw records are returned.

## How the decision works

- **COMPLETE** means every expected system has a record inside the window, including its endpoints, with no unexpected sources or future records.
- **GAP** identifies missing or stale records. Repeated observations for one system cannot fill another system’s gap.
- **REVIEW** flags an unexpected source or future timestamp when coverage is otherwise complete.
- **UNKNOWN** stops evaluation if the inventory, timestamps or records are malformed.

The newest eligible record wins. A later timestamp outside the window cannot certify an earlier collection. Unexpected and future records remain visible even when a gap takes priority.

## What this establishes

This check supports evidence review for continuous monitoring (NIST SP 800-53 CA-7). It assumes an authoritative inventory and UTC timestamps. A fresh record does not establish its authenticity or the effectiveness of a control.

[Explore the related evidence lab](https://mustafalutfi.com/lab/) for interactive coverage, configuration and remediation examples.

## Did the record change?

Run `node --test` to exercise the freshness and integrity checks. The receipt holds only a SHA-256 fingerprint of the exact bytes. A different newline changes the result.

```js
import { collectReceipt, verifyEvidence } from './receipt.mjs';
const sample = new TextEncoder().encode('fictional observation');
const receipt = await collectReceipt(sample);
const result = await verifyEvidence(sample, receipt?.input_sha256);
console.log(result.status);
```

This round trip illustrates the API. In a review, obtain the reference from an independently protected source. A replacement record and replacement reference can agree. MATCH confirms byte agreement only. CHANGED requires investigation. UNKNOWN means a valid comparison was unavailable. Use nonempty byte arrays up to 1 MiB. Keep sensitive inputs and fingerprints private. This example provides no signature, custody, timestamp or retention guarantee.
