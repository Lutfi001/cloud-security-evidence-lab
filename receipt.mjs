// Local demonstration. Inputs are exact bytes, never a path or URL.
export async function collectReceipt(bytes) {
  if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > 1048576 ||
      !(bytes.buffer instanceof ArrayBuffer)) return null;
  try {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const input_sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
    return { input_sha256 };
  } catch {
    return null;
  }
}

export async function verifyEvidence(bytes, trustedDigest) {
  const receipt = await collectReceipt(bytes);
  if (!receipt || typeof trustedDigest !== 'string' || !/^[a-f0-9]{64}$/i.test(trustedDigest)) {
    return { status: 'UNKNOWN', receipt };
  }
  const same = receipt.input_sha256 === trustedDigest.toLowerCase();
  return { status: same ? 'MATCH' : 'CHANGED', receipt };
}
